"use client";

import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api/errors";
import { probeVideoDuration, probeAudioDuration } from "@/lib/local-media";
import { type MediaKind, validateFile } from "@/lib/media";

import type { RecordingCheck } from "@/lib/dubbing-preflight";

// A result belongs to one File object. Never enable a new upload with an old probe.
export function useRecordingCheck(file: File | null, kind: MediaKind) {
  const [result, setResult] = useState<RecordingCheck>();
  useEffect(() => {
    setResult(undefined);
    if (!file) return;
    const recording = file;
    const controller = new AbortController();
    const { signal } = controller;
    async function check() {
      try {
        const contentType = validateFile(recording, kind);
        const info = contentType.startsWith("video/")
          ? await probeVideoDuration(recording, signal)
          : await probeAudioDuration(recording, {
              signal,
              expectedContentType: contentType,
            });
        if (!signal.aborted)
          setResult({
            file: recording,
            contentType,
            ...info,
            audioDurationSeconds:
              info.audioDurationSeconds ?? info.durationSeconds,
          });
      } catch (error) {
        if (!signal.aborted)
          setResult({ file: recording, error: errorMessage(error) });
      }
    }
    void check();
    return () => controller.abort();
  }, [file, kind]);
  return result?.file === file ? result : undefined;
}
