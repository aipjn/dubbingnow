"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  AudioLines,
  Captions,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Languages,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import type { DubbingSegment, JobStatus } from "@/lib/api/types";
import type { SeparatedTrack } from "@/lib/audio-separation";
import { sampleSegments } from "@/lib/fixed-dubbing-fixture";
import styles from "./dubbing-workspace.module.css";

export interface WorkspaceMedia {
  url: string;
  video: boolean;
}

const sampleReview = {
  clip: 2,
  suggestion: "Ahora imagina contar tu historia en otro idioma.",
  reason:
    "Makes the invitation more conversational while keeping the original meaning.",
  scores: [
    { label: "Pronunciation", value: 92 },
    { label: "Naturalness", value: 86 },
    { label: "Timing", value: 90 },
  ],
};

const steps = [
  { label: "Transcribe", states: ["transcribing"] },
  { label: "Translate", states: ["translating"] },
  { label: "Synthesize", states: ["synthesizing"] },
  { label: "Align", states: ["aligning", "rendering"] },
];

function timecode(seconds: number, precise = false) {
  const milliseconds = Math.floor(Math.max(0, seconds) * 1000);
  const minutes = Math.floor(milliseconds / 60000);
  const remainder = Math.floor((milliseconds % 60000) / 1000);
  const base = `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  return precise
    ? `${base}.${String(Math.floor((milliseconds % 1000) / 10)).padStart(2, "0")}`
    : base;
}

const PEAK_COUNT = 360;

function useWaveform(source: Blob | string | undefined) {
  const [decoded, setDecoded] = useState<{
    source: Blob | string;
    peaks: number[];
    duration: number;
  }>();
  useEffect(() => {
    if (!source || !window.AudioContext) return;
    const controller = new AbortController();
    const context = new AudioContext({ sampleRate: 16000 });
    async function decode(input: Blob | string) {
      try {
        let data: ArrayBuffer;
        if (typeof input === "string") {
          const response = await fetch(input, {
            signal: controller.signal,
            credentials: "omit",
          });
          if (!response.ok) return;
          data = await response.arrayBuffer();
        } else data = await input.arrayBuffer();
        if (controller.signal.aborted) return;
        const audio = await context.decodeAudioData(data);
        if (controller.signal.aborted) return;
        const peaks = Array.from<number>({ length: PEAK_COUNT }).fill(0);
        const stride = audio.length / PEAK_COUNT;
        for (let channel = 0; channel < audio.numberOfChannels; channel++) {
          const samples = audio.getChannelData(channel);
          for (let index = 0; index < peaks.length; index++) {
            const start = Math.floor(index * stride);
            const end = Math.floor((index + 1) * stride);
            for (let point = start; point < end; point++)
              peaks[index] = Math.max(peaks[index], Math.abs(samples[point]));
          }
        }
        const max = Math.max(0.05, ...peaks);
        setDecoded({
          source: input,
          peaks: peaks.map((peak) => peak / max),
          duration: audio.duration,
        });
      } catch {
        // A browser can play some containers it cannot decode for waveform drawing.
      } finally {
        void context.close().catch(() => {});
      }
    }
    void decode(source);
    return () => controller.abort();
  }, [source]);
  return decoded && decoded.source === source ? decoded : undefined;
}

function Waveform({
  source,
  offset = 0,
  duration,
}: {
  source?: Blob | string;
  offset?: number;
  duration: number;
}) {
  const waveform = useWaveform(source);
  if (!waveform || !duration) return null;
  const visible = Math.min(duration - offset, waveform.duration);
  if (visible <= 0) return null;
  const count = Math.ceil(
    (waveform.peaks.length * visible) / waveform.duration,
  );
  return (
    <div
      className={styles.waveBars}
      aria-hidden="true"
      style={{
        left: `${(offset / duration) * 100}%`,
        width: `${(visible / duration) * 100}%`,
      }}
    >
      {waveform.peaks.slice(0, count).map((peak, index) => (
        <i key={index} style={{ height: `${Math.max(4, 94 * peak)}%` }} />
      ))}
    </div>
  );
}

interface Props {
  heading: string;
  filename?: string;
  original?: WorkspaceMedia;
  dubbed?: WorkspaceMedia;
  originalWave?: Blob | string;
  dubbedWave?: string;
  separatedTracks?: SeparatedTrack[];
  duration?: number;
  offset?: number;
  script?: DubbingSegment[];
  sample: boolean;
  sourceLanguage: string;
  targetLanguage: string;
  status?: JobStatus;
  loading?: { label: string; progress: number; cancel?: () => void };
  notice?: ReactNode;
  onMediaError?: () => void;
}

type PreviewTrack = "original" | "dubbed" | number;

export function DubbingWorkspace({
  heading,
  filename,
  original,
  dubbed,
  originalWave,
  dubbedWave,
  separatedTracks,
  duration: requestedDuration,
  offset,
  script,
  sample,
  sourceLanguage,
  targetLanguage,
  status,
  loading,
  notice,
  onMediaError,
}: Props) {
  const segments = sample ? sampleSegments : (script ?? []);
  const [durationFromMedia, setDurationFromMedia] = useState(0);
  const duration = requestedDuration || durationFromMedia;
  const [preferredTrack, setPreferredTrack] = useState<PreviewTrack>();
  const selectedStem =
    typeof preferredTrack === "number"
      ? separatedTracks?.[preferredTrack]
      : undefined;
  const track =
    typeof preferredTrack === "number" && selectedStem
      ? preferredTrack
      : preferredTrack === "original" && original
        ? "original"
        : preferredTrack === "dubbed" && dubbed
          ? "dubbed"
          : dubbed
            ? "dubbed"
            : "original";
  const media = selectedStem
    ? { url: selectedStem.url, video: false }
    : track === "dubbed"
      ? dubbed
      : original;
  const mediaOffset = selectedStem ? offset || 0 : 0;
  const hasVideo = Boolean(original?.video || dubbed?.video);
  const player = useRef<HTMLMediaElement | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  useEffect(() => {
    setMediaReady(false);
  }, [media?.url]);
  const mediaLoading = Boolean(media && !mediaReady) || Boolean(loading);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<number>();
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [tab, setTab] = useState<"script" | "review">("script");
  const [showSampleReview, setShowSampleReview] = useState(false);
  const activeSegment = segments.findIndex(
    (segment) => time >= segment.start && time < segment.end,
  );
  const selectedIndex = selected ?? (activeSegment === -1 ? 0 : activeSegment);
  const selectedSegment = segments[selectedIndex];
  const draft = drafts[selectedIndex];
  const step = steps.findIndex(
    (item) => status && item.states.includes(status),
  );
  const ready = status === "completed";
  const progressPosition = duration
    ? Math.min(100, (time / duration) * 100)
    : 0;
  const tickStep =
    duration > 180
      ? 30
      : duration > 60
        ? 10
        : duration > 20
          ? 5
          : duration > 10
            ? 2
            : 1;
  const ticks = Array.from(
    { length: Math.floor(duration / tickStep) + 1 },
    (_, index) => index * tickStep,
  );

  function seek(seconds: number) {
    const next = Math.max(0, Math.min(seconds, duration));
    position.current = next;
    setTime(next);
    if (player.current?.readyState) {
      player.current.currentTime = Math.min(
        Math.max(0, next - mediaOffset),
        player.current.duration,
      );
    }
    reveal(next);
  }

  function reveal(seconds: number) {
    const pane = scroll.current;
    if (!pane || !duration || zoom === 1) return;
    const pixel = (seconds / duration) * pane.scrollWidth;
    if (pixel < pane.scrollLeft || pixel > pane.scrollLeft + pane.clientWidth)
      pane.scrollLeft = pixel - pane.clientWidth * 0.2;
  }

  function jumpTo(index: number, showScript = true) {
    const segment = segments[index];
    if (!segment) return;
    setSelected(index);
    if (showScript) setTab("script");
    seek(segment.start);
  }

  function edit(text: string) {
    setDrafts((previous) => ({ ...previous, [selectedIndex]: text }));
  }

  function togglePlayback() {
    const current = player.current;
    if (!current) return;
    if (!current.paused) current.pause();
    else {
      if (current.ended) seek(mediaOffset);
      setSelected(undefined);
      void current.play().catch(() => onMediaError?.());
    }
  }

  function switchTrack(next: PreviewTrack) {
    if (next === track) return;
    player.current?.pause();
    setPlaying(false);
    setPreferredTrack(next);
  }

  function seekFromLane(event: React.MouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setSelected(undefined);
    seek(((event.clientX - bounds.left) / bounds.width) * duration);
  }

  const mediaEvents = {
    onLoadedMetadata: (event: React.SyntheticEvent<HTMLMediaElement>) => {
      const element = event.currentTarget;
      if (!Number.isFinite(element.duration)) return;
      if (!selectedStem) setDurationFromMedia(element.duration);
      const next = Math.min(element.duration + mediaOffset, position.current);
      element.currentTime = Math.max(0, next - mediaOffset);
      position.current = next;
      setTime(next);
      setPlaying(false);
    },
    onTimeUpdate: (event: React.SyntheticEvent<HTMLMediaElement>) => {
      const element = event.currentTarget;
      if (
        element.seeking ||
        (element.paused &&
          element.currentTime === 0 &&
          position.current < mediaOffset)
      )
        return;
      const next = element.currentTime + mediaOffset;
      position.current = next;
      setTime(next);
      if (!element.paused) reveal(next);
    },
    onLoadedData: () => setMediaReady(true),
    onCanPlay: () => setMediaReady(true),
    onPlay: () => {
      setSelected(undefined);
      setPlaying(true);
    },
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onError: onMediaError,
  };

  function clipLane(lane: "originalText" | "translatedText", empty: string) {
    return (
      <div className={styles.lane} data-lane={lane}>
        {duration > 0 &&
          segments.map((segment, index) => (
            <button
              className={styles.clip}
              type="button"
              key={index}
              aria-label={`${lane === "originalText" ? "Original" : "Translation"} at ${timecode(segment.start, true)}: ${lane === "translatedText" ? (drafts[index] ?? segment[lane]) : segment[lane]}`}
              aria-pressed={index === selectedIndex}
              title={
                lane === "translatedText"
                  ? (drafts[index] ?? segment[lane])
                  : segment[lane]
              }
              onClick={() => jumpTo(index)}
              style={{
                left: `${(segment.start / duration) * 100}%`,
                width: `${((segment.end - segment.start) / duration) * 100}%`,
              }}
            >
              {lane === "translatedText"
                ? (drafts[index] ?? segment[lane])
                : segment[lane]}
            </button>
          ))}
        {!segments.length && <span className={styles.trackHint}>{empty}</span>}
      </div>
    );
  }

  function audioLane(
    mode: PreviewTrack,
    available: boolean,
    waveform: ReactNode,
  ) {
    return (
      <div
        className={styles.lane}
        data-lane={typeof mode === "number" ? "separated" : mode}
      >
        {available ? (
          <div
            className={styles.audioClip}
            data-selected={
              typeof mode === "number" && track === mode ? "true" : undefined
            }
            onClick={(event) => {
              switchTrack(mode);
              seekFromLane(event);
            }}
          >
            {waveform}
          </div>
        ) : (
          <span className={styles.trackHint}>
            {mode === "dubbed" && !ready
              ? "Waiting for speech synthesis"
              : "Audio unavailable"}
          </span>
        )}
      </div>
    );
  }

  const workspaceHeader = (
    <header className={styles.header}>
      <div className={styles.headerTitle}>
        <div className={styles.mark}>
          <Film size={20} />
        </div>
        <div>
          <h2>{heading}</h2>
          <p>{filename || "Dubbing workspace"}</p>
        </div>
      </div>
      <span className={styles.languages}>
        {sourceLanguage} <span aria-hidden="true">→</span> {targetLanguage}
      </span>
    </header>
  );
  if (notice)
    return (
      <section className={styles.studio} data-interrupted aria-label="Dubbing workspace">
        {workspaceHeader}
        {notice}
      </section>
    );

  return (
    <section className={styles.studio} aria-label="Dubbing workspace">
      {workspaceHeader}

      <div className={styles.sequence} aria-label="Dubbing stages">
        {steps.map(({ label }, index) => (
          <span
            key={label}
            data-state={
              ready || index < step
                ? "done"
                : index === step
                  ? "active"
                  : "waiting"
            }
          >
            {ready || index < step ? <Check size={13} /> : <i />}
            {label}
          </span>
        ))}
      </div>
      {loading && (
        <div className={styles.progress} role="status">
          <span>{loading.label}</span>
          <progress
            value={loading.progress}
            max={100}
            aria-label="Dubbing progress"
          />
          {loading.cancel && (
            <button type="button" onClick={loading.cancel}>
              <X size={14} /> Cancel
            </button>
          )}
        </div>
      )}

      <div className={styles.reviewArea}>
        <div className={styles.previewPanel}>
          <div className={styles.previewTop}>
            <span>Preview</span>
            <div
              className={styles.switcher}
              role="group"
              aria-label="Preview audio track"
            >
              <button
                type="button"
                aria-pressed={track === "original"}
                disabled={!original}
                onClick={() => switchTrack("original")}
              >
                Original
              </button>
              <button
                type="button"
                aria-pressed={track === "dubbed"}
                disabled={!dubbed}
                onClick={() => switchTrack("dubbed")}
              >
                Dubbed
              </button>
            </div>
          </div>
          <div className={styles.screen}>
            {media?.video ? (
              <video
                key={media.url}
                ref={(element) => {
                  player.current = element;
                }}
                src={media.url}
                preload="auto"
                playsInline
                aria-label={
                  track === "dubbed"
                    ? "Dubbed video preview"
                    : "Original video preview"
                }
                {...mediaEvents}
              />
            ) : media ? (
              <>
                <AudioLines className={styles.audioArtwork} size={45} />
                <audio
                  key={media.url}
                  controls
                  ref={(element) => {
                    player.current = element;
                  }}
                  src={media.url}
                  preload="auto"
                  aria-label={
                    selectedStem
                      ? `${selectedStem.name} preview`
                      : track === "dubbed"
                        ? "Dubbed audio preview"
                        : "Original audio preview"
                  }
                  {...mediaEvents}
                />
              </>
            ) : (
              <p>Waiting for audio to preview</p>
            )}
          </div>
          <div className={styles.transport}>
            <button
              type="button"
              aria-label="Previous segment"
              disabled={!segments[selectedIndex - 1]}
              onClick={() => jumpTo(selectedIndex - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className={styles.play}
              aria-label={
                mediaLoading ? "Loading media…" : playing ? "Pause" : "Play"
              }
              disabled={!media || mediaLoading}
              onClick={togglePlayback}
            >
              {mediaLoading ? (
                <Loader2 size={17} className="spin" />
              ) : playing ? (
                <Pause size={17} fill="currentColor" />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
            </button>
            <button
              type="button"
              aria-label="Next segment"
              disabled={!segments[selectedIndex + 1]}
              onClick={() => jumpTo(selectedIndex + 1)}
            >
              <ChevronRight size={16} />
            </button>
            <span>
              {timecode(time, true)} <span>/ {timecode(duration, true)}</span>
            </span>
          </div>
        </div>

        <aside className={styles.inspector} aria-label="Segment inspector">
          <nav className={styles.tabs} aria-label="Inspector views">
            <button
              type="button"
              aria-pressed={tab === "script"}
              onClick={() => setTab("script")}
            >
              <Captions size={16} /> Script
            </button>
            <button
              type="button"
              aria-pressed={tab === "review"}
              onClick={() => setTab("review")}
            >
              <Sparkles size={15} /> AI review
            </button>
          </nav>
          {tab === "script" ? (
            selectedSegment ? (
              <div className={styles.inspectorBody}>
                <div className={styles.segmentHeading}>
                  <span>
                    Segment {selectedIndex + 1} of {segments.length}
                  </span>
                  <span>
                    {timecode(selectedSegment.start, true)} –{" "}
                    {timecode(selectedSegment.end, true)}
                  </span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Original transcript</span>
                  <p dir="auto">{selectedSegment.originalText}</p>
                </div>
                <label className={styles.field}>
                  <span className={styles.fieldLabel}>Translated text</span>
                  <textarea
                    dir="auto"
                    value={draft ?? selectedSegment.translatedText}
                    onChange={(event) => edit(event.target.value)}
                    maxLength={3000}
                  />
                </label>
                {draft !== undefined &&
                  draft !== selectedSegment.translatedText && (
                    <div className={styles.draftNote}>
                      <span>
                        Draft · Preview and download use the generated wording.
                      </span>
                      <button
                        type="button"
                        onClick={() => edit(selectedSegment.translatedText)}
                      >
                        Reset
                      </button>
                    </div>
                  )}
              </div>
            ) : (
              <div className={styles.inspectorBody}>
                <p className={styles.empty}>
                  {ready
                    ? "This result has no saved transcript."
                    : "Select a transcript clip when the script is ready."}
                </p>
              </div>
            )
          ) : (
            <div className={styles.inspectorBody}>
              {sample && showSampleReview ? (
                <>
                  <p className={styles.sampleNote}>
                    Sample review · Illustrative scores
                  </p>
                  <button
                    type="button"
                    className={styles.timeLink}
                    onClick={() => jumpTo(sampleReview.clip, false)}
                  >
                    {timecode(sampleSegments[sampleReview.clip].start, true)} ·
                    Translation suggestion
                  </button>
                  <p className={styles.suggestion}>{sampleReview.suggestion}</p>
                  <p className={styles.empty}>{sampleReview.reason}</p>
                  <button
                    type="button"
                    className={styles.reviewButton}
                    onClick={() => {
                      setDrafts((previous) => ({
                        ...previous,
                        [sampleReview.clip]: sampleReview.suggestion,
                      }));
                      jumpTo(sampleReview.clip);
                    }}
                  >
                    Apply to draft
                  </button>
                  <p className={styles.fieldLabel}>Generated audio</p>
                  <div className={styles.scores}>
                    {sampleReview.scores.map(({ label, value }) => (
                      <div key={label}>
                        <span>{label}</span>
                        <meter
                          min={0}
                          max={100}
                          value={value}
                          aria-label={label}
                        />
                        <strong>
                          {value}
                          <span> / 100</span>
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h3>Check before publishing</h3>
                  <p className={styles.empty}>
                    Review translation suggestions, pronunciation, naturalness
                    and timing. AI review is optional.
                  </p>
                  {sample ? (
                    <button
                      type="button"
                      className={styles.reviewButton}
                      onClick={() => setShowSampleReview(true)}
                    >
                      <Sparkles size={15} /> View sample review
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={styles.reviewButton}
                        disabled
                      >
                        <Sparkles size={15} /> Run AI review
                      </button>
                      <p className={styles.sampleNote}>
                        AI review is not connected yet.
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <div className={styles.timeline}>
        <div className={styles.timelineTop}>
          <h3>Timeline</h3>
          <div className={styles.zoom} role="group" aria-label="Timeline zoom">
            <button
              type="button"
              aria-label="Zoom out"
              disabled={zoom === 1}
              onClick={() => setZoom(zoom - 1)}
            >
              <Minus size={14} />
            </button>
            <span>{zoom * 100}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              disabled={!duration || zoom === 4}
              onClick={() => setZoom(zoom + 1)}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div className={styles.trackGrid}>
          <div className={styles.trackLabels}>
            <div aria-hidden="true" />
            {hasVideo && (
              <div>
                <Film size={15} /> Video
              </div>
            )}
            <div>
              <AudioLines size={15} /> Original audio
            </div>
            <div>
              <Captions size={15} /> Original text
            </div>
            <div>
              <Languages size={15} /> Translation
            </div>
            <div>
              <AudioLines size={15} /> Dubbed audio
            </div>
            {separatedTracks?.map((stem, index) => (
              <div key={stem.url} className={styles.stemLabel}>
                <button
                  type="button"
                  aria-label={`Preview ${stem.name}`}
                  aria-pressed={track === index}
                  onClick={() => switchTrack(index)}
                >
                  {stem.name}
                </button>
                <a
                  href={stem.url}
                  download={stem.filename}
                  aria-label={`Download ${stem.name}`}
                  title={`Download ${stem.name}`}
                >
                  <Download size={14} aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
          <div className={styles.timelineScroll} ref={scroll}>
            <div
              className={styles.trackSurface}
              style={
                {
                  width: `${zoom * 100}%`,
                  "--tick-size": `${duration ? (tickStep / duration) * 100 : 20}%`,
                } as CSSProperties
              }
            >
              <div className={styles.ruler}>
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    style={{
                      left: `${duration ? (tick / duration) * 100 : 0}%`,
                    }}
                  >
                    {timecode(tick)}
                  </span>
                ))}
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.01}
                  value={Math.min(time, duration)}
                  disabled={!duration}
                  aria-label="Timeline playhead"
                  aria-valuetext={timecode(time, true)}
                  onChange={(event) => {
                    setSelected(undefined);
                    seek(Number(event.target.value));
                  }}
                />
              </div>
              {hasVideo && (
                <div className={styles.lane}>
                  <div className={styles.videoClip} onClick={seekFromLane}>
                    <Film size={14} /> <span>{filename || "Source video"}</span>
                  </div>
                </div>
              )}
              {audioLane(
                "original",
                !!original,
                <Waveform
                  source={
                    originalWave ||
                    (original?.video ? undefined : original?.url)
                  }
                  duration={duration}
                  offset={offset}
                />,
              )}
              {clipLane(
                "originalText",
                ready ? "Transcript unavailable" : "Waiting for transcription",
              )}
              {clipLane(
                "translatedText",
                ready ? "Translation unavailable" : "Waiting for translation",
              )}
              {audioLane(
                "dubbed",
                !!dubbed,
                <Waveform
                  source={dubbedWave || dubbed?.url}
                  duration={duration}
                />,
              )}
              {separatedTracks?.map((stem, index) => (
                <div
                  key={stem.url}
                  role="group"
                  aria-label={`${stem.name} audio track`}
                >
                  {audioLane(
                    index,
                    true,
                    <Waveform
                      source={stem.url}
                      duration={duration}
                      offset={offset}
                    />,
                  )}
                </div>
              ))}
              <div
                className={styles.playhead}
                style={{ left: `${progressPosition}%` }}
                aria-hidden="true"
              >
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
