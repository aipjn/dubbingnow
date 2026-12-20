"use client";
import { useState } from "react";
import { AudioLines, ChevronDown } from "lucide-react";
import type { Capabilities, VoiceMode } from "@/lib/api/types";
import { isFishPresetVoice } from "@/lib/preset-voices";
import {
  savePresetVoice,
  usePresetVoice,
  type VoiceChoice,
} from "@/lib/preset-voice-selection";
import { VoiceLibraryDialog } from "./voice-library";

export function useDubbingVoice(
  target: string,
  capabilities: Capabilities | null,
) {
  const [voiceModeOverride, setVoiceMode] = useState<VoiceMode>();
  const [choosingVoice, setChoosingVoice] = useState(false);
  const [pickedVoice, setPickedVoice] = useState<{
    language: string;
    voice: VoiceChoice | null;
  }>();
  const savedVoice = usePresetVoice(target);
  const selectedPresetVoice =
    pickedVoice?.language === target ? pickedVoice.voice : savedVoice;
  const [consentFiles, setConsentFiles] = useState<(File | null)[]>([null]);
  const voiceMode: VoiceMode =
    voiceModeOverride ??
    (!selectedPresetVoice &&
    capabilities?.voiceCloning?.provider === "fish" &&
    capabilities.voiceCloning.enabled !== false
      ? "clone"
      : "preset");
  const presetUnavailable = Boolean(
    selectedPresetVoice &&
    capabilities &&
    (isFishPresetVoice(selectedPresetVoice.id)
      ? !capabilities.fishPresetVoices
      : !capabilities.presetVoices?.includes(selectedPresetVoice.id)),
  );
  const consentRequired =
    capabilities?.voiceCloning?.requiresConsentRecording ?? true;
  const [simulateFailure, setSimulateFailure] = useState(false);

  return {
    target,
    capabilities,
    voiceMode,
    setVoiceMode,
    selectedPresetVoice,
    presetUnavailable,
    consentRequired,
    consentFiles,
    setConsentFiles,
    choosingVoice,
    setChoosingVoice,
    setPickedVoice,
    simulateFailure,
    setSimulateFailure,
  };
}

export function DubbingVoiceSettings({
  voice,
  disabled,
  checkingConsent,
  fixedFixture,
}: {
  voice: ReturnType<typeof useDubbingVoice>;
  disabled: boolean;
  checkingConsent: boolean;
  fixedFixture: boolean;
}) {
  const {
    target,
    capabilities,
    voiceMode,
    setVoiceMode,
    selectedPresetVoice,
    presetUnavailable,
    consentRequired,
    consentFiles,
    setConsentFiles,
    choosingVoice,
    setChoosingVoice,
    setPickedVoice,
    simulateFailure,
    setSimulateFailure,
  } = voice;
  return (
    <>
      <label className="field-label target-label" htmlFor="voice-mode">
        Voice
      </label>
      <div className="select-wrap">
        <AudioLines size={16} />
        <select
          id="voice-mode"
          value={voiceMode}
          disabled={!capabilities || disabled}
          onChange={(e) => setVoiceMode(e.target.value as VoiceMode)}
        >
          <option value="preset">Preset voices</option>
          <option
            value="clone"
            disabled={
              capabilities?.voiceCloning?.enabled === false ||
              capabilities?.voiceCloning?.singleVoiceTest === true
            }
          >
            Clone original voice
          </option>
        </select>
        <ChevronDown size={14} />
      </div>
      {voiceMode === "preset" &&
      (capabilities?.presetVoices?.length || capabilities?.fishPresetVoices) ? (
        <div className="preset-voice-picker">
          <span className="field-label">Preset voice</span>
          <button
            type="button"
            className="preset-voice-button"
            onClick={() => setChoosingVoice(true)}
            disabled={disabled}
          >
            <AudioLines size={16} aria-hidden="true" />
            {selectedPresetVoice?.name || "Choose a voice"}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {selectedPresetVoice && (
            <button
              type="button"
              className="preset-voice-reset"
              disabled={disabled}
              onClick={() => {
                try {
                  savePresetVoice(target, null);
                  setPickedVoice(undefined);
                } catch {
                  setPickedVoice({
                    language: target,
                    voice: null,
                  });
                }
              }}
            >
              Use automatic match
            </button>
          )}
          {presetUnavailable && (
            <p className="tool-error" role="status">
              This preset is unavailable. Choose another voice or use automatic
              match.
            </p>
          )}
          {choosingVoice && (
            <VoiceLibraryDialog
              fixedFixture={fixedFixture}
              language={target}
              fishEnabled={!!capabilities?.fishPresetVoices}
              geminiEnabled={!!capabilities?.presetVoices?.length}
              onChoose={(voice, persisted) => {
                setPickedVoice(
                  persisted ? undefined : { language: target, voice },
                );
                setVoiceMode("preset");
              }}
              onClose={() => setChoosingVoice(false)}
            />
          )}
        </div>
      ) : null}
      {fixedFixture && voiceMode === "clone" && (
        <label className="dubbing-separation-option">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(event) => setSimulateFailure(event.target.checked)}
          />
          Simulate voice reference failure
        </label>
      )}
      {voiceMode === "clone" && capabilities?.voiceCloning?.singleVoiceTest && (
        <p className="clone-consents">
          Voice cloning is currently unavailable. Choose a preset voice to
          continue.
        </p>
      )}
      {capabilities?.maxSpeakers &&
        !capabilities?.voiceCloning?.singleVoiceTest && (
          <p className="clone-consents">
            Choose a clear recording with up to {capabilities.maxSpeakers}{" "}
            {capabilities.maxSpeakers === 1 ? "speaker" : "speakers"} taking
            turns. Background music is replaced by the new voice track.
          </p>
        )}
      {voiceMode === "clone" &&
        !capabilities?.voiceCloning?.singleVoiceTest &&
        !consentRequired && (
          <p className="clone-consents">
            For best voice cloning results, use clean dialogue. If your
            recording has background music or noise, we recommend checking{" "}
            <strong>Separate source audio</strong> below.
          </p>
        )}
      {voiceMode === "clone" && consentRequired && (
        <div className="clone-consents">
          <p>
            Each original speaker must record their consent. List speakers in
            the order they first speak.
          </p>
          <details>
            <summary>What to record</summary>
            <p>
              Record the following statement in your own voice, in English or
              Chinese. MP3 or WAV, up to 30 seconds and 2 MB.
            </p>
            <blockquote>
              I am the owner of this voice and I consent to Google using this
              voice to create a synthetic voice model.
            </blockquote>
            <blockquote>
              我是此声音的拥有者并授权谷歌使用此声音创建语音合成模型
            </blockquote>
          </details>
          {consentFiles.map((consent, speaker) => (
            <label key={speaker} className="consent-file-label">
              Speaker {speaker + 1} consent
              {consent ? ` · ${consent.name}` : ""}
              <input
                type="file"
                accept=".wav,.mp3"
                disabled={disabled}
                onChange={(e) => {
                  const next = e.target.files?.[0] || null;
                  setConsentFiles((files) =>
                    files.map((f, i) => (i === speaker ? next : f)),
                  );
                }}
              />
            </label>
          ))}
          {checkingConsent && <p role="status">Checking consent recordings…</p>}
          <div className="consent-actions">
            <button
              type="button"
              disabled={
                disabled ||
                consentFiles.length >= (capabilities?.maxSpeakers ?? 4)
              }
              onClick={() => setConsentFiles((files) => [...files, null])}
            >
              Add speaker
            </button>
            {consentFiles.length > 1 && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => setConsentFiles((files) => files.slice(0, -1))}
              >
                Remove last speaker
              </button>
            )}
          </div>
          <p>
            We choose a clean 10–30 second passage from your recording for each
            voice. We use a preset voice for anyone without a clean passage.
          </p>
        </div>
      )}
    </>
  );
}
