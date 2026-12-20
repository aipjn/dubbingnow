"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowRight, AudioLines, Download } from "lucide-react";
import {
  separationInput,
  separationSample,
  separationTracks,
} from "@/lib/audio-separation";
import { audioSeparation } from "@/lib/catalog";
import { SeedStatus } from "./seed-status";
import { ToolAlert } from "./tool-alert";
import { RecordingUpload } from "./recording-upload";
import { useFilePreview } from "./use-file-preview";
import { useFlowPreview } from "./use-flow-preview";
import { useSeedUpload } from "./use-seed-upload";
import styles from "./seed-tool.module.css";

export function AudioSeparationTool({
  fixedFixture,
}: {
  fixedFixture: boolean;
}) {
  const { file, chooseFile, job, localInput } = useSeedUpload(
    "separation",
    fixedFixture,
    true,
  );
  const flow = useFlowPreview(fixedFixture);
  const preview = useFilePreview(file);
  const heading = useRef<HTMLHeadingElement>(null);
  const isVideo = Boolean(file?.name.match(/\.(mp4|mov)$/i));
  const original =
    fixedFixture && (!localInput || flow.ready)
      ? separationSample.audio
      : preview;
  const ready = job.ready;
  const tracks = fixedFixture
    ? flow.ready
      ? separationSample.tracks
      : undefined
    : ready && separationTracks(ready);
  const showResult = Boolean(tracks?.length);

  const setup = useRef<HTMLDivElement>(null);
  const wasShowingResult = useRef(false);
  useLayoutEffect(() => {
    if (showResult === wasShowingResult.current) return;
    wasShowingResult.current = showResult;
    const target = showResult ? heading.current : setup.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    const { top, bottom } = target.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight)
      target.scrollIntoView({ block: "start", behavior: "instant" });
  }, [showResult]);

  function separate() {
    if (fixedFixture) {
      flow.start();
      return;
    }
    if (!file) return;
    void job.run({
      file,
      settings: {},
      prepare: isVideo ? (signal) => separationInput(file, signal) : undefined,
    });
  }

  return (
    <div className="tool-wrap">
      <div className="tool-card">
        <div className="tool-card-heading">
          <span>
            <span className="live-dot" />
            {audioSeparation.name}
          </span>
          {localInput && !flow.ready ? (
            <span className="tool-free">Local preview</span>
          ) : fixedFixture ? (
            <span className="tool-free">Fixed test audio</span>
          ) : (
            <span className="tool-free">5 credits/min</span>
          )}
        </div>
        {showResult ? (
          <div className={styles.result}>
            <h2 ref={heading} tabIndex={-1}>
              Separated audio tracks
            </h2>
            <p>
              {fixedFixture
                ? "Saved tracks from the fixed sample mix."
                : "Preview and download each track individually."}
            </p>
            <div
              className={styles.tracks}
              onPlay={(event) => {
                event.currentTarget
                  .querySelectorAll("audio, video")
                  .forEach((player) => {
                    if (player !== event.target)
                      (player as HTMLMediaElement).pause();
                  });
              }}
            >
              {original && (
                <div className={styles.track}>
                  <h3>Original mix</h3>
                  {isVideo && !fixedFixture ? (
                    <video
                      src={original}
                      aria-label="Original mix"
                      controls
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <audio
                      src={original}
                      aria-label="Original mix"
                      controls
                      preload="metadata"
                    />
                  )}
                </div>
              )}
              {tracks?.map(({ name, url, filename }) => (
                <div className={styles.track} key={url}>
                  <h3>{name}</h3>
                  <audio
                    src={url}
                    aria-label={name}
                    controls
                    preload="metadata"
                  />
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
              onClick={() => (fixedFixture ? flow.reset() : job.reset())}
            >
              Back to setup
            </button>
          </div>
        ) : job.loadingSaved ? (
          <div className={styles.result} role="status">
            <p>{job.phase || "Loading saved result…"}</p>
          </div>
        ) : (
          <div className="tool-body" ref={setup} tabIndex={-1}>
            <div className={`upload-column ${styles.upload}`}>
              <RecordingUpload
                inputId="separation-media-file"
                accept=".mp3,.wav,.mp4,.mov"
                fileName={
                  fixedFixture && !localInput
                    ? "dialogue-music-effects.wav"
                    : file?.name
                }
                prompt="Drop your audio or video here"
                details={
                  fixedFixture && !localInput
                    ? "Fixed sample · Dialogue, music and effects"
                    : "MP3, WAV, MP4 or MOV · 2–360 seconds"
                }
                disabled={
                  !job.allowUpload || flow.running || Boolean(job.phase)
                }
                onFile={chooseFile}
              />
              {original &&
                (isVideo && (!fixedFixture || localInput) ? (
                  <video
                    src={original}
                    aria-label="Original mix preview"
                    controls
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <audio
                    src={original}
                    aria-label="Original mix preview"
                    controls
                    preload="metadata"
                  />
                ))}
            </div>
            <div className={styles.settings}>
              <p className="field-label">
                Separate dialogue, music &amp; sound effects
              </p>
              <button
                type="button"
                className="dub-button"
                aria-busy={flow.running || !!job.phase}
                onClick={separate}
                aria-describedby="separation-availability"
                disabled={
                  flow.running ||
                  job.previewBlocked ||
                  (!fixedFixture &&
                    (!job.enabled || !file || Boolean(job.phase)))
                }
              >
                <AudioLines size={17} aria-hidden="true" />
                {fixedFixture ? "Separate audio" : job.phase || "Separate audio"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <SeedStatus
                id="separation-availability"
                job={job}
                flow={fixedFixture}
                sample={
                  flow.running
                    ? "Simulating processing…"
                    : localInput
                      ? "Local check only. The result uses a saved sample."
                      : "Open the saved tracks for the sample mix."
                }
                hint={
                  "For video uploads, we extract the audio in your browser."
                }
              />
            </div>
          </div>
        )}
        {job.error && job.allowUpload && <ToolAlert message={job.error} />}
      </div>
    </div>
  );
}
