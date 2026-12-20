import path from "node:path";
import { rm } from "node:fs/promises";
import type { ServerConfig } from "./config";
import type { DubbingSegment, JobStatus, VoiceTier } from "../lib/api/types";
import type { PresetVoice } from "../lib/preset-voices";
import type {
  Segment,
  SpeechProvider,
  VoicePresentation,
  TranslatedSegmentHandler,
} from "./providers/google";
import { planSpeechTiming } from "./speech-timing";
import { decodeChunk, prepareSpeech, alignSegment, AudioWriter } from "./media";
import { requireValue, checkSpeakerCount } from "./errors";
import { PipelineMetrics, mapConcurrent } from "./pipeline-metrics";
import {
  scanReferences,
  pickSpeakerReferenceWindow,
  referenceMessage,
  type ReferenceIssue,
  rankReferences,
  type ReferenceCandidate,
} from "./voice-reference";

// Keep the written address in subtitles. A trailing comma may be spoken as "coma".
export function speechText(text: string, language: string) {
  if (!/^es(?:-|$)/i.test(language) || !text.includes("@")) return text;
  return text.replace(
    /([\w.+-]+)@([\w-]+(?:\.[\w-]+)+)(,?)/g,
    (_, local: string, domain: string, comma: string, index: number) => {
      const address = local + " arroba " + domain.replaceAll(".", " punto ");
      return (
        address +
        (comma && text.slice(index + local.length + domain.length + 2).trim()
          ? comma
          : "")
      );
    },
  );
}
export interface PipelineInput {
  source: string;
  audioDuration: number;
  duration: number;
  offset: number;
  sourceLanguage: string;
  targetLanguage: string;
  tier: VoiceTier;
  mode: "preset" | "clone";
  presetVoice?: PresetVoice;
  consentFiles: Map<number, string>;
  dir: string;
}
export interface PipelineReport {
  mode: "preset" | "clone";
  audioSeconds: number;
  segments: number;
  speakers: number;
  concurrency: number;
  fallbackSpeakers: number[];
  references: ReferenceCandidate[];
  referenceRejections: Record<string, number>;
  timings: ReturnType<PipelineMetrics["snapshot"]>;
  cloneProvider?: "google" | "fish";
  savedVoiceReused?: boolean;
  streamingText?: boolean;
  synthesisCharacters?: number;
  speechTiming: ReturnType<typeof planSpeechTiming>;
}
export async function analyzeRecording(
  config: ServerConfig,
  provider: SpeechProvider,
  input: PipelineInput,
  signal: AbortSignal,
  metrics = new PipelineMetrics(),
  stage: (
    status: JobStatus,
    progress: number,
  ) => void | Promise<void> = () => {},
  includeTranslation = false,
  onSegment?: TranslatedSegmentHandler,
) {
  const batches: Segment[][] = [],
    speakers = new Map<number, VoicePresentation>();
  const translatedBatches: Segment[][] = [];
  let detected = input.sourceLanguage,
    context = "",
    count = 0;
  let candidates: ReferenceCandidate[] = [];
  const issues: ReferenceIssue[] = [];
  const rejections: Record<string, number> = {};
  for (let start = 0; start < input.audioDuration; start += 120) {
    signal.throwIfAborted();
    await stage("transcribing", 5 + (30 * start) / input.audioDuration);
    const duration = Math.min(120, input.audioDuration - start);
    const chunk = await metrics.measure("decode", () =>
      decodeChunk(
        config,
        input.source,
        path.join(input.dir, "chunk.wav"),
        start,
        duration,
        signal,
        input.mode === "clone" ? 24000 : 16000,
      ),
    );
    const combined =
      includeTranslation &&
      config.combinedTextPipeline &&
      provider.transcribeTranslated;
    const transcript: {
      language: string;
      segments: Segment[];
      translatedSegments?: Segment[];
    } = combined
      ? await metrics.measure("transcribeTranslate", () =>
          provider.transcribeTranslated!(
            chunk,
            duration,
            input.sourceLanguage,
            input.targetLanguage,
            context,
            signal,
            onSegment
              ? (original, translated) =>
                  onSegment(
                    {
                      ...original,
                      start: original.start + start,
                      end: original.end + start,
                    },
                    {
                      ...translated,
                      start: translated.start + start,
                      end: translated.end + start,
                    },
                  )
              : undefined,
            start + input.offset,
          ),
        )
      : await metrics.measure("transcribe", () =>
          provider.transcribe(
            chunk,
            duration,
            input.sourceLanguage,
            context,
            signal,
            start + input.offset,
          ),
        );
    if (transcript.translatedSegments)
      translatedBatches.push(
        transcript.translatedSegments.map((s) => ({
          ...s,
          start: s.start + start,
          end: s.end + start,
        })),
      );
    if (detected === "auto") detected = transcript.language;
    count += transcript.segments.length;
    requireValue(
      count <= config.maxSegments,
      "PROCESSING_FAILED",
      "This recording contains too many speech segments.",
      502,
    );
    for (const segment of transcript.segments) {
      if (
        !speakers.has(segment.speaker) ||
        speakers.get(segment.speaker) === "neutral"
      )
        speakers.set(segment.speaker, segment.voicePresentation || "neutral");
      segment.voicePresentation = speakers.get(segment.speaker);
    }
    checkSpeakerCount(speakers.size, config.maxSpeakers);
    if (input.mode === "clone") {
      const scan = await metrics.measure("referenceSelection", async () =>
        scanReferences(chunk, transcript.segments, start),
      );
      for (const issue of scan.issues)
        issues.push({
          ...issue,
          start: issue.start + input.offset,
          end: issue.end + input.offset,
        });
      candidates = rankReferences([...candidates, ...scan.candidates]);
      for (const [reason, n] of Object.entries(scan.rejected))
        rejections[reason] = (rejections[reason] || 0) + n;
      // Audio-quality checks are advisory only: prefer the cleanest passage when
      // available, otherwise always take each speaker's best spoken window and
      // let the user decide whether to enable Separate source audio.
      const missingSpeakers = new Set(
        transcript.segments
          .map((s) => s.speaker)
          .filter((sp) => !candidates.some((c) => c.speaker === sp)),
      );
      if (missingSpeakers.size > 0) {
        const directMatches: ReferenceCandidate[] = [];
        for (const sp of missingSpeakers) {
          const picked = pickSpeakerReferenceWindow(
            transcript.segments,
            sp,
            start,
          );
          if (picked) directMatches.push(picked);
        }
        if (directMatches.length > 0) {
          candidates = rankReferences([...candidates, ...directMatches]);
        }
      }
    }
    context = transcript.segments
      .map(
        (s) => `Speaker ${s.speaker} (${s.voicePresentation} voice): ${s.text}`,
      )
      .join("\n");
    batches.push(
      transcript.segments.map((s) => ({
        ...s,
        start: s.start + start,
        end: s.end + start,
      })),
    );
  }
  requireValue(
    count > 0,
    "PROCESSING_FAILED",
    "No readable speech was found in this recording.",
    502,
  );
  return {
    batches,
    translatedBatches,
    speakers,
    detected,
    count,
    candidates,
    rejections,
    issues,
  };
}

export async function dubRecording(
  config: ServerConfig,
  provider: SpeechProvider,
  input: PipelineInput,
  signal: AbortSignal,
  metrics = new PipelineMetrics(),
  stage: (
    status: JobStatus,
    progress: number,
  ) => void | Promise<void> = () => {},
) {
  if (input.mode === "clone")
    requireValue(
      provider.replicate,
      "SERVICE_UNAVAILABLE",
      "Voice cloning is not configured.",
      503,
    );
  const concurrency = config.synthesisConcurrency ?? 3;
  const controller = new AbortController();
  signal = AbortSignal.any([signal, controller.signal]);
  const existingVoice =
    input.mode === "clone" && provider.existingVoice
      ? await metrics.measure("savedVoice", () =>
          provider.existingVoice!(signal),
        )
      : undefined;
  const streaming = !!(
    config.streamingTextPipeline &&
    config.combinedTextPipeline &&
    existingVoice &&
    input.mode === "clone" &&
    provider.cloneProvider === "fish" &&
    provider.singleVoiceTest &&
    provider.requiresConsentRecording === false &&
    provider.transcribeTranslated
  );
  const fallback = new Set<number>();
  async function synthesize(
    segment: Segment,
    index: number,
    voice: string | undefined,
    presentation: VoicePresentation | undefined,
    child: AbortSignal,
  ) {
    const start = segment.start + input.offset;
    if (start >= input.duration) return null;
    metrics.mark("firstSynthesisStart");
    const clip = await metrics.measure("synthesize", () =>
      (fallback.has(segment.speaker) && provider.speakPreset
        ? provider.speakPreset
        : provider.speak
      ).call(
        provider,
        speechText(segment.text, input.targetLanguage),
        segment.speaker,
        input.tier,
        input.targetLanguage,
        child,
        presentation,
        voice,
        input.presetVoice,
      ),
    );
    metrics.audioReady();
    return metrics.measure("probeSpeech", () =>
      prepareSpeech(config, clip, input.dir, index, child),
    );
  }
  const early: ReturnType<typeof synthesize>[] = [];
  const active = new Set<ReturnType<typeof synthesize>>();
  let firstSpeaker: number | undefined;
  const onSegment: TranslatedSegmentHandler = async (original, translated) => {
    requireValue(
      early.length < config.maxSegments,
      "PROCESSING_FAILED",
      "Too many streamed speech segments.",
      502,
    );
    firstSpeaker ??= original.speaker;
    requireValue(
      original.speaker === firstSpeaker,
      "INVALID_REQUEST",
      "This test uses one saved voice. Choose a single-speaker recording until more voices are enabled.",
    );
    metrics.mark("firstTranslatedSegment");
    // Backpressure bounds real in-flight TTS and audio probing, including across audio chunks.
    while (active.size >= concurrency) await Promise.race(active);
    signal.throwIfAborted();
    const task = synthesize(
      translated,
      early.length,
      existingVoice,
      original.voicePresentation,
      signal,
    ).catch((error) => {
      controller.abort(error);
      throw error;
    });
    early.push(task);
    active.add(task);
    void task.finally(() => active.delete(task)).catch(() => {});
  };
  try {
    const {
      batches,
      translatedBatches,
      speakers,
      detected,
      count,
      candidates,
      rejections,
      issues,
    } = await analyzeRecording(
      config,
      provider,
      input,
      signal,
      metrics,
      stage,
      true,
      streaming ? onSegment : undefined,
    );
    metrics.mark("analysisCompleted");
    const selected = [...speakers.keys()].map((s) =>
      candidates.find((c) => c.speaker === s),
    );
    if (input.mode === "clone") {
      if (provider.singleVoiceTest)
        requireValue(
          speakers.size === 1,
          "INVALID_REQUEST",
          "This test uses one saved voice. Choose a single-speaker recording until more voices are enabled.",
        );
      // New clones always wait for full validation; speculative TTS only uses an existing Fish voice.
      for (const speaker of speakers.keys()) {
        requireValue(
          existingVoice || candidates.some((c) => c.speaker === speaker),
          "INVALID_REQUEST",
          `${referenceMessage(speaker, issues)} Try Remove Music first to isolate speech, or switch to a preset voice.`,
        );
        requireValue(
          provider.requiresConsentRecording === false ||
            input.consentFiles.has(speaker),
          "INVALID_REQUEST",
          `Add the original speaker's consent recording for speaker ${speaker + 1}.`,
        );
      }
    }
    const voiceKeys = new Map<number, string>();
    let translated: Segment[][] = [];
    await stage("translating", 35);
    // Voice preparation and translation are independent; drain both on failure.
    await mapConcurrent(
      ["translation", "voice"] as const,
      2,
      signal,
      async (task, _index, child) => {
        if (task === "translation") {
          translated =
            translatedBatches.length === batches.length
              ? translatedBatches
              : await mapConcurrent(
                  batches,
                  Math.min(concurrency, 2),
                  child,
                  (segments, _i, s) =>
                    metrics.measure("translate", () =>
                      provider.translate(segments, input.targetLanguage, s),
                    ),
                );
        } else if (input.mode === "clone") {
          if (existingVoice) {
            for (const speaker of speakers.keys())
              voiceKeys.set(speaker, existingVoice);
            return;
          }
          await mapConcurrent(
            selected.filter((c): c is ReferenceCandidate => !!c),
            concurrency,
            child,
            async (candidate, i, s) => {
              const reference = await metrics.measure("referenceExtract", () =>
                decodeChunk(
                  config,
                  input.source,
                  path.join(input.dir, `reference-${i}.wav`),
                  candidate.start,
                  candidate.end - candidate.start,
                  s,
                  24000,
                ),
              );
              const consentSource = input.consentFiles.get(candidate.speaker);
              // Limit consent to 30s; provider verifies the spoken statement and speaker match.
              const consent = consentSource
                ? await metrics.measure("consentDecode", () =>
                    decodeChunk(
                      config,
                      consentSource,
                      path.join(input.dir, `consent-${i}.wav`),
                      0,
                      30,
                      s,
                      24000,
                    ),
                  )
                : Buffer.alloc(0);
              const referenceText = batches
                .flat()
                .filter(
                  (segment) =>
                    segment.speaker === candidate.speaker &&
                    segment.start >= candidate.start - 0.03 &&
                    segment.end <= candidate.end + 0.03,
                )
                .map((s) => s.text)
                .join(" ");
              const voice = await metrics.measure("replicate", () =>
                provider.replicate!(
                  reference,
                  consent,
                  s,
                  referenceText,
                  candidate.speaker,
                ),
              );
              voiceKeys.set(candidate.speaker, voice);
            },
          );
        }
      },
    );
    const segments = translated.flat();
    const timeline: DubbingSegment[] = [];
    const originals = batches.flat();
    requireValue(
      segments.length === originals.length,
      "PROCESSING_FAILED",
      "The translation could not be matched to the transcript.",
      502,
    );
    requireValue(
      !early.length || early.length === segments.length,
      "PROCESSING_FAILED",
      "Incomplete streamed translation.",
      502,
    );
    if (segments.length) metrics.mark("firstTranslatedSegment");
    let finished = 0;
    await stage("synthesizing", 50);
    const prepared = await mapConcurrent(
      segments,
      concurrency,
      signal,
      async (segment, index, child) => {
        const result =
          index < early.length
            ? await early[index]
            : await synthesize(
                segment,
                index,
                voiceKeys.get(segment.speaker),
                speakers.get(segment.speaker),
                child,
              );
        finished++;
        await stage("synthesizing", 50 + (40 * finished) / segments.length);
        return result;
      },
    );
    await stage("aligning", 90);
    const clips = prepared.flatMap((clip, index) => {
      if (!clip) return [];
      const segment = segments[index];
      const start = segment.start + input.offset;
      const end = Math.min(input.duration, segment.end + input.offset);
      return [
        {
          clip,
          index,
          start,
          end,
          speaker: segment.speaker,
          seconds: clip.seconds,
        },
      ];
    });
    const speechTiming = planSpeechTiming(clips);
    for (const [i, { index }] of clips.entries()) {
      const { start, end } = speechTiming[i];
      timeline.push({
        start,
        end,
        originalText: originals[index].text,
        translatedText: segments[index].text,
      });
    }
    const aligned = await mapConcurrent(
      clips,
      concurrency,
      signal,
      async ({ clip }, i, child) => {
        const { start, end } = speechTiming[i];
        const file = await metrics.measure("align", () =>
          alignSegment(config, clip, end - start, child),
        );
        return { file, start };
      },
    );
    const output = path.join(input.dir, "result.wav"),
      writer = new AudioWriter(output, input.duration);
    try {
      await metrics.measure("write", async () => {
        await writer.init();
        for (const item of aligned) {
          await writer.add(item.file, item.start, signal);
          await rm(item.file, { force: true });
        }
      });
    } finally {
      await metrics.measure("flush", () => writer.close());
    }
    signal.throwIfAborted();
    const report: PipelineReport = {
      mode: input.mode,
      audioSeconds: input.audioDuration,
      segments: count,
      speakers: speakers.size,
      concurrency,
      fallbackSpeakers: [...fallback].map((id) => id + 1),
      references: selected.filter((c): c is ReferenceCandidate => !!c),
      referenceRejections: rejections,
      speechTiming,
      timings: metrics.snapshot(),
      cloneProvider:
        input.mode === "clone" ? provider.cloneProvider || "google" : undefined,
      savedVoiceReused: !!existingVoice,
      streamingText: streaming && early.length > 0,
      synthesisCharacters: segments.reduce(
        (sum, segment) =>
          sum + speechText(segment.text, input.targetLanguage).length,
        0,
      ),
    };
    return {
      output,
      sourceLanguage: detected,
      speakerCount: speakers.size,
      timeline,
      report,
    };
  } finally {
    controller.abort();
    await Promise.allSettled(early);
  }
}
