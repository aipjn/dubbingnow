"use client";

import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api/errors";
import { probeAudioDuration } from "@/lib/local-media";
import { validateFile } from "@/lib/media";

export function useConsentCheck(files: (File | null)[], required: boolean) {
  const [checked, setChecked] = useState<{
    files: typeof files;
    error: string;
  }>();
  useEffect(() => {
    if (!required) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function check() {
      for (const [index, file] of files.entries()) {
        if (!file) continue;
        try {
          const expectedContentType = validateFile(file, "audio", 2_000_000);
          if (expectedContentType === "audio/mp4")
            throw new Error("Choose an MP3 or PCM WAV consent recording.");
          const { durationSeconds } = await probeAudioDuration(file, {
            signal,
            expectedContentType,
          });
          if (durationSeconds > 30)
            throw new Error("Choose a consent recording up to 30 seconds.");
        } catch (cause) {
          if (!signal.aborted)
            setChecked({
              files,
              error: `Speaker ${index + 1} consent. ${errorMessage(cause)}`,
            });
          return;
        }
      }
      if (!signal.aborted) setChecked({ files, error: "" });
    }
    void check();
    return () => controller.abort();
  }, [required, files]);
  return {
    pending: required && checked?.files !== files,
    error: required && checked?.files === files ? checked.error : "",
  };
}
