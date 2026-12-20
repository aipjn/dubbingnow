"use client";

import { useEffect, useRef, useState } from "react";
import type { SeparatedTrack } from "@/lib/audio-separation";
import { mixTracks } from "@/lib/mix-tracks";
import { mergeVideoAudio } from "@/lib/local-media";

export function DubbingMix({
  tracks,
  voiceUrl,
  duration,
  offset,
  video,
}: {
  tracks: SeparatedTrack[];
  voiceUrl: string;
  duration: number;
  offset: number;
  video: File | null;
}) {
  const [mix, setMix] = useState<{
    url: string;
    filename: string;
    video: boolean;
  }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (mix) URL.revokeObjectURL(mix.url);
    },
    [mix],
  );
  const background = tracks.filter(
    (t) => t.name === "Music" || t.name === "Sound effects",
  );
  if (!background.length) return null;

  async function prepare() {
    const request = new AbortController();
    controller.current = request;
    const { signal } = request;
    setBusy(true);
    setError("");
    const load = async (url: string) => {
      const response = await fetch(url, { signal, credentials: "same-origin" });
      if (!response.ok) throw new Error("Track unavailable");
      return response.blob();
    };
    try {
      const audio = await mixTracks(
        [
          { load: () => load(voiceUrl), offsetSeconds: 0, gain: 1 },
          ...background.map((t) => ({
            load: () => load(t.url),
            offsetSeconds: offset,
            gain: t.name === "Music" ? 0.35 : 0.6,
          })),
        ],
        duration,
        signal,
      );
      const merged = video
        ? await mergeVideoAudio(video, audio, { signal })
        : null;
      signal.throwIfAborted();
      setMix({
        url: URL.createObjectURL(
          merged
            ? new Blob([merged.buffer], { type: merged.contentType })
            : audio,
        ),
        filename: merged ? "dubbed-mix.mp4" : "dubbed-mix.wav",
        video: !!merged,
      });
    } catch {
      if (!signal.aborted)
        setError(
          "Couldn’t prepare the mix. Check the individual tracks and try again. Your voice-only download is still available.",
        );
    } finally {
      if (controller.current === request) setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: 16 }}>
      {mix ? (
        <>
          {mix.video ? (
            <video
              controls
              playsInline
              aria-label="Mixed video preview"
              src={mix.url}
              style={{
                display: "block",
                width: "100%",
                maxHeight: 360,
                background: "#111",
                marginBottom: 12,
              }}
            />
          ) : (
            <audio
              controls
              aria-label="Mixed audio preview"
              src={mix.url}
              style={{ display: "block", maxWidth: "100%", marginBottom: 12 }}
            />
          )}
          <a
            className="button button-dark"
            download={mix.filename}
            href={mix.url}
          >
            Download mixed {mix.video ? "video" : "audio"}
          </a>
        </>
      ) : (
        <button
          type="button"
          className="button button-light"
          disabled={busy}
          onClick={() => void prepare()}
        >
          {busy
            ? "Preparing mix…"
            : "Preview mix with " +
              background.map((t) => t.name.toLowerCase()).join(" and ")}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
