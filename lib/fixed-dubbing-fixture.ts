import type { DubbingSegment, JobResult } from "./api/types";

export const sampleSegments: DubbingSegment[] = [
  {
    start: 0,
    end: 1.91,
    originalText: "Every story begins with a voice.",
    translatedText: "Cada historia comienza con una voz.",
  },
  {
    start: 1.91,
    end: 6.02,
    originalText:
      "A voice that shares an idea, opens a door, and brings people together.",
    translatedText:
      "Una voz que comparte una idea, abre una puerta y une a las personas.",
  },
  {
    start: 6.02,
    end: 8.87,
    originalText: "Now imagine your story, in another language.",
    translatedText: "Ahora imagina tu historia, en otro idioma.",
  },
];

export const dubbingSampleInput = {
  video: {
    url: "/demo/english.mp4",
    filename: "a-story-worth-sharing.mp4",
    type: "video/mp4",
  },
  audio: {
    url: "/demo/english.wav",
    filename: "a-story-worth-sharing.wav",
    type: "audio/wav",
  },
};

export const fixedTestVideo = {
  url: "/demo/spanish.mp4",
  filename: "dubbingnow-spanish-sample.mp4",
  audioUrl: "/demo/spanish-video-track.wav",
  audioFilename: "dubbingnow-spanish-sample.wav",
};

const dubbedAudio = {
  url: "/demo/spanish.wav",
  filename: "dubbingnow-spanish-sample.wav",
  contentType: "audio/wav",
  expiresAt: null,
};

export const fixedTestResult: JobResult = {
  mediaType: "audio",
  preview: dubbedAudio,
  download: dubbedAudio,
  durationSeconds: 8.867,
  sourceLanguage: "en",
  targetLanguage: "es",
  speakerCount: 1,
  isDemo: true,
  segments: sampleSegments,
};

export function previewJob(
  status: "transcribing" | "translating" | "completed" | "failed",
): import("./api/types").Job {
  const timestamp = new Date().toISOString();
  return {
    id: "fixed-dubbing-fixture",
    status,
    progress: status === "completed" ? 100 : status === "translating" ? 60 : 30,
    createdAt: timestamp,
    updatedAt: timestamp,
    pollAfterMs: 0,
    cacheHit: false,
    result: status === "completed" ? fixedTestResult : null,
    error:
      status === "failed"
        ? {
            code: "VOICE_REFERENCE_REQUIRED",
            stage: "transcribing",
            retryable: false,
            message:
              "Speaker 1 needs a clean, natural 10–30 second passage without overlapping voices. At 0.00–6.38s, the continuous passage is under 10 seconds.",
          }
        : null,
  };
}
