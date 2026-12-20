"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Download,
  Globe2,
  Languages,
  Mic2,
} from "lucide-react";
import { fetchSeedAudioTrack, seedAudioTrackUrl } from "@/lib/api/seed-audio";
import { aiVoiceover, videoTranslation } from "@/lib/catalog";
import {
  dubbingSampleInput,
  fixedTestVideo,
  sampleSegments,
} from "@/lib/fixed-dubbing-fixture";
import { mergeVideoAudio } from "@/lib/local-media";
import {
  loadJobSourceVideo,
  saveJobSourceVideo,
} from "@/lib/local-video-cache";
import { voiceoverScriptMaxLength } from "@/lib/seed-audio";
import {
  videoTranslationLanguages,
  videoTranslationTarget,
} from "@/lib/video-translation";
import { SeedStatus } from "./seed-status";
import { ToolAlert } from "./tool-alert";
import { RecordingUpload } from "./recording-upload";
import { useFilePreview } from "./use-file-preview";
import { useFlowPreview } from "./use-flow-preview";
import { useSeedUpload } from "./use-seed-upload";
import styles from "./seed-tool.module.css";

const voiceoverSample = {
  source: "/demo/english-silent.mp4",
  inputName: "a-story-worth-sharing-silent.mp4",
  script: sampleSegments.map(({ originalText }) => originalText).join(" "),
  result: {
    url: dubbingSampleInput.video.url,
    filename: "dubbingnow-voiceover-sample.mp4",
  },
};

export function SeedVideoTool({
  workflow,
  defaultTarget = "es",
  fixedFixture,
}: {
  workflow: "translation" | "voiceover";
  defaultTarget?: string;
  fixedFixture: boolean;
}) {
  const voiceover = workflow === "voiceover";
  const name = voiceover ? aiVoiceover.name : videoTranslation.name;
  const { file, chooseFile, job, localInput } = useSeedUpload(
    workflow,
    fixedFixture,
  );
  const preview = useFilePreview(file);
  const [target, setTarget] = useState(() =>
    videoTranslationTarget(defaultTarget),
  );
  const [script, setScript] = useState("");
  const flow = useFlowPreview(fixedFixture);
  const [video, setVideo] = useState<{
    url: string;
    filename: string;
    audioUrl?: string;
    sourceUrl?: string;
  }>();
  const [savedVideoState, setSavedVideoState] = useState<
    "idle" | "checking" | "none"
  >("idle");
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const originalPlayer = useRef<HTMLVideoElement>(null);
  const resultPlayer = useRef<HTMLVideoElement>(null);
  const sourceUrl =
    fixedFixture && (!localInput || flow.ready)
      ? voiceover
        ? voiceoverSample.source
        : dubbingSampleInput.video.url
      : video?.sourceUrl || preview;
  const output = fixedFixture
    ? flow.ready
      ? voiceover
        ? voiceoverSample.result
        : fixedTestVideo
      : undefined
    : video;
  const targetName = fixedFixture
    ? "Spanish"
    : videoTranslationLanguages.find(({ code }) => code === target)?.name ||
      target;
  const action = voiceover ? "Generate voiceover" : "Translate video";

  useEffect(() => {
    if (output) resultHeading.current?.focus({ preventScroll: true });
  }, [output]);

  useEffect(() => {
    if (!video) return;
    return () => {
      URL.revokeObjectURL(video.url);
      if (video.audioUrl) URL.revokeObjectURL(video.audioUrl);
      if (video.sourceUrl) URL.revokeObjectURL(video.sourceUrl);
    };
  }, [video]);

  // When a saved or resumed Seed Audio task is ready without an active merged video,
  // check IndexedDB first and stay in loading state while rebuilding the full MP4 player.
  useEffect(() => {
    if (fixedFixture || !job.ready || video) {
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
        const audio = await fetchSeedAudioTrack(
          workflow,
          job.ready!.ticket,
          controller.signal,
        );
        const merged = await mergeVideoAudio(cached, audio, {
          signal: controller.signal,
        });
        if (!alive || controller.signal.aborted) return;
        setVideo({
          url: URL.createObjectURL(
            new Blob([merged.buffer], { type: merged.contentType }),
          ),
          filename: merged.filename,
          audioUrl: voiceover ? undefined : URL.createObjectURL(audio),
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
  }, [fixedFixture, job.ready, video, voiceover, workflow]);

  function submit() {
    if (fixedFixture) {
      flow.start();
      return;
    }
    if (!file || (voiceover && !script.trim())) return;
    void job.run({
      file,
      settings: voiceover
        ? { script: script.trim() }
        : { targetLanguage: target },
      onTicket(savedTicket) {
        void saveJobSourceVideo(savedTicket, file);
      },
      async finish({ ticket }, signal) {
        const audio = await fetchSeedAudioTrack(workflow, ticket, signal);
        const merged = await mergeVideoAudio(file, audio, { signal });
        if (!signal.aborted)
          setVideo({
            url: URL.createObjectURL(
              new Blob([merged.buffer], { type: merged.contentType }),
            ),
            filename: merged.filename,
            audioUrl: voiceover ? undefined : URL.createObjectURL(audio),
          });
      },
    });
  }

  const originalLabel = voiceover
    ? fixedFixture
      ? "Original silent video"
      : "Original video"
    : fixedFixture
      ? "Original English video"
      : "Original video";
  const outputLabel = voiceover
    ? "Narrated video"
    : `Translated ${targetName} video`;
  const audioUrl = fixedFixture ? fixedTestVideo.audioUrl : video?.audioUrl;
  const Icon = voiceover ? Mic2 : Languages;

  return (
    <div className="tool-wrap">
      <div className="tool-card">
        <div className="tool-card-heading">
          <span>
            <span className="live-dot" />
            {name}
          </span>
          {localInput && !flow.ready ? (
            <span className="tool-free">Local preview</span>
          ) : fixedFixture ? (
            <span className="tool-free">Fixed test video</span>
          ) : (
            <span className="tool-free">
              {voiceover ? "40 credits/min" : "30 credits/min"}
            </span>
          )}
        </div>
        {output ? (
          <div className={styles.result}>
            <h2 ref={resultHeading} tabIndex={-1}>
              {voiceover ? "Voiceover preview" : "Translation preview"}
            </h2>
            {fixedFixture && (
              <p>
                {voiceover
                  ? "Saved narration for the fixed test video."
                  : "Saved English-to-Spanish result for the fixed test video."}
              </p>
            )}
            <div className={styles.players}>
              <div>
                <h3>{originalLabel}</h3>
                <video
                  ref={originalPlayer}
                  src={sourceUrl}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={originalLabel}
                  onPlay={() => resultPlayer.current?.pause()}
                />
              </div>
              <div>
                <h3>{outputLabel}</h3>
                <video
                  ref={resultPlayer}
                  src={output.url}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={outputLabel}
                  onPlay={() => originalPlayer.current?.pause()}
                />
              </div>
            </div>
            <div className={styles.actions}>
              <a
                className="button button-dark"
                href={output.url}
                download={output.filename}
              >
                <Download size={16} aria-hidden="true" /> Download video
              </a>
              {!voiceover && audioUrl && (
                <a
                  className="button button-light"
                  href={audioUrl}
                  download={
                    fixedFixture
                      ? fixedTestVideo.audioFilename
                      : "translated-audio.wav"
                  }
                >
                  <Download size={16} aria-hidden="true" /> Download translated
                  audio
                </a>
              )}
              <button
                type="button"
                className="button button-light"
                onClick={() => {
                  if (fixedFixture) flow.reset();
                  else {
                    setVideo(undefined);
                    job.reset();
                  }
                }}
              >
                Back to setup
              </button>
            </div>
          </div>
        ) : !fixedFixture && job.ready && savedVideoState === "none" ? (
          <div className={styles.result}>
            <h2 ref={resultHeading} tabIndex={-1}>
              {voiceover ? "Voiceover result" : "Translation result"}
            </h2>
            <p>
              Play or download your translated audio track below. Results stay
              available for 30 days.
            </p>
            <div className={styles.players}>
              <div>
                <h3>{voiceover ? "Generated voiceover" : "Translated audio"}</h3>
                <audio
                  controls
                  preload="auto"
                  style={{ width: "100%" }}
                  src={seedAudioTrackUrl(workflow, job.ready.ticket)}
                />
              </div>
            </div>
            <div className={styles.actions}>
              <a
                className="button button-dark"
                href={seedAudioTrackUrl(workflow, job.ready.ticket)}
                download={
                  voiceover ? "dubbingnow-voiceover.wav" : "translated-audio.wav"
                }
              >
                <Download size={16} aria-hidden="true" />{" "}
                {voiceover ? "Download voiceover audio" : "Download translated audio"}
              </a>
              <button
                type="button"
                className="button button-light"
                onClick={() => {
                  setVideo(undefined);
                  job.reset();
                }}
              >
                Back to setup
              </button>
            </div>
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
                inputId={`${workflow}-video-file`}
                accept=".mp4,.mov"
                fileName={
                  fixedFixture && !localInput
                    ? voiceover
                      ? voiceoverSample.inputName
                      : dubbingSampleInput.video.filename
                    : file?.name
                }
                prompt="Drop your video here"
                details={
                  fixedFixture && !localInput
                    ? voiceover
                      ? "Fixed sample · Silent video"
                      : "Fixed sample · English"
                    : "MP4 or MOV · 4–360 seconds · Up to 200 MB"
                }
                disabled={
                  !job.allowUpload || flow.running || Boolean(job.phase)
                }
                onFile={chooseFile}
              />
              {sourceUrl && (
                <video
                  src={sourceUrl}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Source video preview"
                  onError={() =>
                    job.setError(
                      "This browser could not play the video preview.",
                    )
                  }
                />
              )}
            </div>
            <div className={styles.settings}>
              {voiceover ? (
                <>
                  <label className="field-label" htmlFor="voiceover-script">
                    Narration script
                  </label>
                  <textarea
                    id="voiceover-script"
                    className={styles.script}
                    rows={5}
                    maxLength={voiceoverScriptMaxLength}
                    value={fixedFixture ? voiceoverSample.script : script}
                    readOnly={fixedFixture}
                    disabled={Boolean(job.phase)}
                    placeholder="Type or paste the words to be spoken"
                    onChange={(event) => {
                      setScript(event.target.value);
                      job.reset();
                    }}
                  />
                </>
              ) : (
                <>
                  <label className="field-label" htmlFor="translation-language">
                    Target language
                  </label>
                  <div className="select-wrap">
                    <Globe2 size={16} aria-hidden="true" />
                    <select
                      id="translation-language"
                      value={fixedFixture ? "es" : target}
                      disabled={fixedFixture || Boolean(job.phase)}
                      onChange={(event) => {
                        setTarget(event.target.value);
                        job.reset();
                      }}
                    >
                      {fixedFixture ? (
                        <option value="es">Spanish</option>
                      ) : (
                        videoTranslationLanguages.map(({ code, name }) => (
                          <option value={code} key={code}>
                            {name}
                          </option>
                        ))
                      )}
                    </select>
                    <ChevronDown size={14} aria-hidden="true" />
                  </div>
                </>
              )}
              <button
                type="button"
                className="dub-button"
                aria-busy={flow.running || !!job.phase}
                aria-describedby={`${workflow}-availability`}
                disabled={
                  flow.running ||
                  job.previewBlocked ||
                  (!fixedFixture &&
                    (!file ||
                      !job.enabled ||
                      Boolean(job.phase) ||
                      (voiceover && !script.trim())))
                }
                onClick={submit}
              >
                <Icon size={17} aria-hidden="true" />
                {fixedFixture ? action : job.phase || action}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <SeedStatus
                id={workflow + "-availability"}
                job={job}
                flow={fixedFixture}
                sample={
                  flow.running
                    ? "Simulating processing…"
                    : localInput
                      ? "Local check only. The result uses a saved sample."
                      : voiceover
                        ? "Open the saved narration."
                        : "Open the saved Spanish translation."
                }
                hint={
                  voiceover
                    ? "Use a silent clip and a script that fits its length."
                    : "Seed Audio detects English or Chinese speech and translates it into your chosen language."
                }
              />
              {!fixedFixture && job.ready && !job.phase && (
                <a
                  className="underline"
                  href={seedAudioTrackUrl(workflow, job.ready.ticket)}
                  download={
                    voiceover ? "voiceover.wav" : "translated-audio.wav"
                  }
                >
                  {voiceover
                    ? "Download narration audio"
                    : "Download translated audio"}
                </a>
              )}
            </div>
          </div>
        )}
        {job.error && job.allowUpload && <ToolAlert message={job.error} />}
      </div>
    </div>
  );
}
