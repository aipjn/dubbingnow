"use client";

import { flowOnly } from "@/lib/workbench-mode";
import { useState } from "react";
import { errorMessage } from "@/lib/api/errors";
import { separationMaxSeconds } from "@/lib/audio-separation";
import { validateFile } from "@/lib/media";
import {
  seedAudioMaxBytes,
  seedVideoMaxBytes,
  type SeedAudioWorkflow,
} from "@/lib/seed-audio";
import { useRecordingCheck } from "./use-recording-check";
import { useSeedAudioJob } from "./use-seed-audio-job";

export function useSeedUpload(
  workflow: SeedAudioWorkflow,
  fixedFixture: boolean,
  allowAudio = false,
) {
  const [file, setFile] = useState<File | null>(null);
  const job = useSeedAudioJob(workflow, fixedFixture);
  const check = useRecordingCheck(
    (fixedFixture && !flowOnly) || workflow === "voiceover" ? null : file,
    allowAudio ? "all" : "video",
  );
  const checking =
    !!file && (!fixedFixture || flowOnly) && workflow !== "voiceover" && !check;
  const min = workflow === "separation" ? 2 : 4;
  const max = workflow === "separation" ? separationMaxSeconds : 360;
  const issue =
    check &&
    ("error" in check
      ? check.error
      : check.durationSeconds < min || check.durationSeconds > max
        ? `Choose a recording between ${min} and ${max} seconds. This one is ${check.durationSeconds.toFixed(1)} seconds.`
        : workflow === "separation" && check.requiresAacCopy
          ? "This browser can’t decode the audio for separation. Try another browser or export a video with a supported audio track."
          : "");
  function chooseFile(next: File) {
    try {
      const video = !allowAudio || /\.(mp4|mov)$/i.test(next.name);
      const type = validateFile(
        next,
        video ? "video" : "audio",
        video ? seedVideoMaxBytes : seedAudioMaxBytes,
      );
      if (type === "audio/mp4")
        throw new Error("Choose an MP3, WAV, MP4 or MOV file.");
      job.reset();
      setFile(next);
    } catch (cause) {
      // Keep a resumable ticket, but never submit an earlier selection by accident.
      if (!job.ticket) setFile(null);
      job.setError(errorMessage(cause));
    }
  }
  const enabled = job.enabled && !checking && !issue;
  const localInput = !!file && flowOnly;
  return {
    file,
    chooseFile,
    localInput,
    job: {
      ...job,
      previewBlocked: flowOnly && Boolean(checking || issue || job.error),
      allowUpload: !fixedFixture || flowOnly,
      enabled,
      error: issue || job.error,
      status: checking
        ? "Checking file, duration and audio track…"
        : issue
          ? "Choose another recording to continue."
          : job.status,
      run: (args: Parameters<typeof job.run>[0]) =>
        enabled &&
        job.run({
          ...args,
          durationSeconds:
            args.durationSeconds ??
            (check && !("error" in check) ? check.durationSeconds : undefined),
        }),
    },
  };
}
