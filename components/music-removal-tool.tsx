"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Download, Music2 } from "lucide-react";
import {
  extractAudioForSeparation,
  separationMaxSeconds,
  separationSample,
  separationTracks,
} from "@/lib/audio-separation";
import { musicRemoval } from "@/lib/catalog";
import type { VideoTimeline } from "@/lib/local-media-types";
import {
  loadJobSourceVideo,
  saveJobSourceVideo,
} from "@/lib/local-video-cache";
import { renderWithoutMusic } from "@/lib/music-removal";
import { seedVideoMaxBytes } from "@/lib/seed-audio";
import { SeedStatus } from "./seed-status";
import { ToolAlert } from "./tool-alert";
import { RecordingUpload } from "./recording-upload";
import { useFilePreview } from "./use-file-preview";
import { useFlowPreview } from "./use-flow-preview";
import { useSeedUpload } from "./use-seed-upload";
import styles from "./seed-tool.module.css";

export function MusicRemovalTool({ fixedFixture }: { fixedFixture: boolean }) {
  const { file, chooseFile, job, localInput } = useSeedUpload(
    "separation",
    fixedFixture,
  );
  const [output, setOutput] = useState<{
    video: string;
    audio: string;
    sourceUrl?: string;
  }>();
  const [savedVideoState, setSavedVideoState] = useState<
    "idle" | "checking" | "none"
  >("idle");
  const flow = useFlowPreview(fixedFixture);
  const sourcePreview = useFilePreview(file);
  const timeline = useRef<VideoTimeline | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const original =
    fixedFixture && (!localInput || flow.ready)
      ? separationSample.video
      : output?.sourceUrl || sourcePreview;
  const result = fixedFixture
    ? flow.ready
      ? {
          video: separationSample.videoWithoutMusic,
          audio: separationSample.audioWithoutMusic,
        }
      : undefined
    : output;

  useEffect(() => {
    if (result?.video) heading.current?.focus({ preventScroll: true });
  }, [result?.video]);

  useEffect(
    () => () => {
      if (output) {
        URL.revokeObjectURL(output.video);
        URL.revokeObjectURL(output.audio);
        if (output.sourceUrl) URL.revokeObjectURL(output.sourceUrl);
      }
    },
    [output],
  );

  // Recover cached source video from IndexedDB when resuming or opening from History.
  useEffect(() => {
    if (fixedFixture || !job.ready || output) {
      setSavedVideoState("idle");
      return;
    }
    const controller = new AbortController();
    let alive = true;
    setSavedVideoState("checking");
    void loadJobSourceVideo(job.ready.ticket).then(async (cached) => {
      if (!alive) return;
      if (!cached) {
        setSavedVideoState("none");
        return;
      }
      try {
        const extracted = await extractAudioForSeparation(
          cached,
          controller.signal,
        );
        const { video, audio } = await renderWithoutMusic(
          cached,
          extracted.timeline,
          job.ready!,
          controller.signal,
        );
        if (!alive || controller.signal.aborted) return;
        setOutput({
          video: URL.createObjectURL(
            new Blob([video.buffer], { type: video.contentType }),
          ),
          audio: URL.createObjectURL(audio),
          sourceUrl: URL.createObjectURL(cached),
        });
        setSavedVideoState("idle");
      } catch {
        if (alive) setSavedVideoState("none");
      }
    });
    return () => {
      alive = false;
      controller.abort();
    };
  }, [fixedFixture, job.ready, output]);

  function removeMusic() {
    if (fixedFixture) {
      flow.start();
      return;
    }
    if (!file) return;
    void job.run({
      file,
      settings: {},
      onTicket(savedTicket) {
        void saveJobSourceVideo(savedTicket, file);
      },
      async prepare(signal) {
        const extracted = await extractAudioForSeparation(file, signal);
        timeline.current = extracted.timeline;
        return extracted.file;
      },
      async finish(result, signal) {
        if (!timeline.current)
          throw new Error("Choose your source video again.");
        const { video, audio } = await renderWithoutMusic(
          file,
          timeline.current,
          result,
          signal,
        );
        if (!signal.aborted)
          setOutput({
            video: URL.createObjectURL(
              new Blob([video.buffer], { type: video.contentType }),
            ),
            audio: URL.createObjectURL(audio),
          });
      },
    });
  }

  return (
    <div className="tool-wrap">
      <div className="tool-card">
        <div className="tool-card-heading">
          <span>
            <span className="live-dot" />
            {musicRemoval.name}
          </span>
          {localInput && !flow.ready ? (
            <span className="tool-free">Local preview</span>
          ) : fixedFixture ? (
            <span className="tool-free">Fixed test video</span>
          ) : (
            <span className="tool-free">5 credits/min</span>
          )}
        </div>
        {result ? (
          <div className={styles.result}>
            <h2 ref={heading} tabIndex={-1}>
              Video without background music
            </h2>
            <div
              className={styles.players}
              onPlay={(event) => {
                event.currentTarget
                  .querySelectorAll("video")
                  .forEach((player) => {
                    if (player !== event.target) player.pause();
                  });
              }}
            >
              <div>
                <h3>Original</h3>
                <video
                  src={original}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Original video with music"
                />
              </div>
              <div>
                <h3>Dialogue and sound effects</h3>
                <video
                  src={result.video}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Video without background music"
                />
              </div>
            </div>
            <div className={styles.actions}>
              <a
                className="button button-dark"
                href={result.video}
                download="video-without-music.mp4"
              >
                <Download size={16} aria-hidden="true" /> Download video
              </a>
              <a
                className="button button-light"
                href={result.audio}
                download="audio-without-music.wav"
              >
                <Download size={16} aria-hidden="true" /> Download audio
              </a>
              <button
                type="button"
                className="button button-light"
                onClick={() => {
                  flow.reset();
                  setOutput(undefined);
                  job.reset();
                }}
              >
                Back to setup
              </button>
            </div>
          </div>
        ) : !fixedFixture && job.ready && savedVideoState === "none" ? (
          <div className={styles.result}>
            <h2 ref={heading} tabIndex={-1}>
              Separated audio tracks
            </h2>
            <p>
              Preview and download the separated dialogue and sound effects
              tracks below.
            </p>
            <div className={styles.tracks}>
              {separationTracks(job.ready).map(({ name, url, filename }) => (
                <div className={styles.track} key={url}>
                  <h3>{name}</h3>
                  <audio src={url} aria-label={name} controls preload="metadata" />
                  <a
                    className="button button-light"
                    href={url}
                    aria-label={`Download ${name}`}
                    download={filename}
                  >
                    <Download size={16} aria-hidden="true" /> Download
                  </a>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="button button-light"
              onClick={() => {
                setOutput(undefined);
                job.reset();
              }}
            >
              Back to setup
            </button>
          </div>
        ) : job.loadingSaved || (!fixedFixture && job.ready) ? (
          <div className={styles.result} role="status">
            <p>
              {job.phase ||
                (job.ready ? "Preparing video preview…" : "Loading saved result…")}
            </p>
          </div>
        ) : (
          <div className="tool-body">
            <div className={`upload-column ${styles.upload}`}>
              <RecordingUpload
                inputId="music-removal-video"
                accept=".mp4,.mov"
                fileName={
                  fixedFixture && !localInput
                    ? "dialogue-music-effects.mp4"
                    : file?.name
                }
                prompt="Drop your video here"
                details={
                  fixedFixture && !localInput
                    ? "Fixed sample · Dialogue, music and effects"
                    : `MP4 or MOV · Up to ${separationMaxSeconds / 60} minutes · ${seedVideoMaxBytes / 1_000_000} MB`
                }
                disabled={
                  !job.allowUpload || flow.running || Boolean(job.phase)
                }
                onFile={chooseFile}
              />
              {original && (
                <video
                  src={original}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Source video preview"
                />
              )}
            </div>
            <div className={styles.settings}>
              <p className="field-label">Keep dialogue and sound effects</p>
              <button
                type="button"
                className="dub-button"
                aria-busy={flow.running || !!job.phase}
                aria-describedby="music-availability"
                onClick={removeMusic}
                disabled={
                  flow.running ||
                  job.previewBlocked ||
                  (!fixedFixture &&
                    (!job.enabled || !file || Boolean(job.phase)))
                }
              >
                <Music2 size={17} aria-hidden="true" />
                {fixedFixture ? "Remove music" : job.phase || "Remove music"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <SeedStatus
                id="music-availability"
                job={job}
                flow={fixedFixture}
                sample={
                  flow.running
                    ? "Simulating processing…"
                    : localInput
                      ? "Local check only. The result uses a saved sample."
                      : "Open the saved comparison."
                }
                hint={"Preview the resulting video before downloading."}
              />
            </div>
          </div>
        )}
        {job.error && job.allowUpload && <ToolAlert message={job.error} />}
      </div>
    </div>
  );
}
