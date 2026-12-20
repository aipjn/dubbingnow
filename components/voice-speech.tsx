"use client";
import { useEffect, useRef, useState } from "react";
import { AudioLines, Download, X } from "lucide-react";
import { getApi } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api/errors";
import type { Capabilities } from "@/lib/api/types";
import {
  loadSampleSpeech,
  speechIssue,
  speechLimit,
  speechSpeeds,
  type SpeechSpeed,
} from "@/lib/speech";
import type { SavedPresetVoice } from "@/lib/preset-voice-selection";
import { useAccount } from "./account/provider";
import s from "./voice-speech.module.css";

export function VoiceSpeech({
  choice,
  fixture,
  access,
  failed,
  onClose,
}: {
  choice?: SavedPresetVoice;
  fixture: boolean;
  access: Capabilities["speech"];
  failed: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [text, setText] = useState("");
  const [speed, setSpeed] = useState<SpeechSpeed>(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    url: string;
    key: string;
    speed: SpeechSpeed;
    text: string;
  }>();
  const account = useAccount();
  const demo = fixture || getApi().mode === "demo";
  const fish = choice?.id.startsWith("fish:");
  const key = JSON.stringify([demo, choice?.id, choice?.language]);
  const clip = result?.key === key ? result : undefined;
  const blocked = demo
    ? ""
    : failed
      ? "Voice service unavailable. Retry the connection in the library."
      : !access || !access[fish ? "fish" : "gemini"]
        ? "Speech generation is unavailable for this voice."
        : !access.guest && !account.session?.user
          ? account.loading
            ? "Checking your session…"
            : "Sign in to generate speech."
          : "";
  const issue = speechIssue(text);
  useEffect(() => {
    if (choice) dialog.current?.showModal();
  }, [choice]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );
  async function generate() {
    if (!choice || issue || blocked || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      const input = {
        voice: choice.id,
        language: choice.language,
        text: text.trim(),
        ...(fish && !demo && speed !== 1 ? { speed } : {}),
      };
      const blob = fixture
        ? await loadSampleSpeech(input, controller.signal)
        : await getApi().generateSpeech(input, controller.signal);
      if (controller.signal.aborted) return;
      if (!blob.size || !blob.type.startsWith("audio/"))
        throw new Error("No playable audio was returned. Try again.");
      setResult({
        url: URL.createObjectURL(blob),
        key,
        text: input.text,
        speed,
      });
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof ApiError && e.code === "RATE_LIMITED"
            ? "Speech request limit reached. Try again later."
            : errorMessage(e),
        );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <dialog
      ref={dialog}
      className={s.panel}
      aria-labelledby="speech-title"
      onClose={() => {
        request.current?.abort();
        request.current = null;
        setBusy(false);
        setError("");
        setSpeed(1);
        onClose();
      }}
    >
      {choice && (
        <>
          <header>
            <span className={s.icon}>
              <AudioLines />
            </span>
            <div>
              <h2 id="speech-title">Create speech</h2>
              <p>
                {choice.name} · {fish ? "Fish Audio" : "Gemini"} ·{" "}
                {new Intl.DisplayNames(["en"], { type: "language" }).of(
                  choice.language,
                )}
              </p>
            </div>
            <button
              type="button"
              className={s.close}
              aria-label="Close speech editor"
              onClick={() => dialog.current?.close()}
            >
              <X size={20} />
            </button>
          </header>
          <label htmlFor="speech-text">
            Text to read{" "}
            <span>
              {text.length} / {speechLimit}
            </span>
          </label>
          <textarea
            id="speech-text"
            autoFocus
            value={text}
            readOnly={busy}
            lang={choice.language}
            placeholder="Type or paste your text here…"
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
          />
          {fish && !demo && (
            <label className={s.speed}>
              Speech speed
              <select
                value={speed}
                disabled={busy}
                onChange={(event) => {
                  const selected = speechSpeeds.find(
                    (n) => n === Number(event.target.value),
                  );
                  if (selected) setSpeed(selected);
                  setError("");
                }}
              >
                {speechSpeeds.map((n) => (
                  <option key={n} value={n}>
                    {n === 1 ? "1× · Normal" : n + "×"}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p>
            {demo
              ? fish
                ? "Flow preview uses a Kore sample, not the selected Fish voice or your text."
                : "Flow preview uses a prerecorded sample. Your text won’t be synthesized."
              : "WAV audio · Up to 10 requests per hour"}
          </p>
          {(blocked || error || (text && issue)) && (
            <p className={s.warning} role="alert">
              {blocked || error || issue}
            </p>
          )}
          <button
            className={s.submit}
            type="button"
            disabled={busy || !!blocked || !!issue}
            onClick={generate}
          >
            <AudioLines size={18} />
            {busy
              ? "Generating…"
              : demo
                ? "Load sample audio"
                : "Generate speech"}
          </button>
          {clip && (
            <div className={s.result}>
              <div>
                <strong>
                  {demo
                    ? "Sample audio"
                    : clip.text === text.trim() &&
                        (!fish || clip.speed === speed)
                      ? "Generated speech"
                      : "Previous generation"}
                  {fish && !demo && ` · ${clip.speed}×`}
                </strong>
                <a
                  href={clip.url}
                  download={
                    demo
                      ? "speech-sample.mp3"
                      : choice.name.replace(/[^\p{L}\p{N}-]/gu, "-") + ".wav"
                  }
                >
                  <Download size={16} />
                  {demo ? "Download MP3" : "Download WAV"}
                </a>
              </div>
              <audio
                controls
                src={clip.url}
                onError={() =>
                  setError("Playback failed. Try downloading the audio.")
                }
              />
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
