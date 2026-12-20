import type { BillingPolicy, Capabilities, Quota } from "./api/types";
import { estimateCredits } from "./billing/policy";

export type RecordingCheck =
  | {
      file: File;
      contentType: string;
      durationSeconds: number;
      audioDurationSeconds: number;
      requiresAacCopy?: boolean;
    }
  | { file: File; error: string };

export function dubbingPreflight({
  checkedFile,
  quota,
  capabilities,
  policy,
  cloning,
  separateSource,
}: {
  checkedFile?: RecordingCheck;
  quota: Quota | null;
  capabilities: Capabilities | null;
  policy: BillingPolicy | null;
  cloning: boolean;
  separateSource: boolean;
}) {
  const validFile =
    checkedFile && !("error" in checkedFile) ? checkedFile : undefined;
  const isVideoFile = validFile?.contentType.startsWith("video/");
  const rate = quota?.kind === "user" ? policy : null;
  const estimatedCredits =
    rate && validFile && quota
      ? estimateCredits(validFile.durationSeconds, rate, quota.voiceTier)
      : null;
  // Video pricing always includes the original timeline. Audio-only separation can shorten an upload.
  const minimumSeconds =
    validFile &&
    (isVideoFile
      ? validFile.durationSeconds
      : separateSource
        ? 0
        : Math.floor(validFile.durationSeconds));
  const minimumRecordingCredits =
    rate && quota && minimumSeconds
      ? estimateCredits(minimumSeconds, rate, quota.voiceTier)
      : null;
  const mediaError =
    checkedFile &&
    ("error" in checkedFile
      ? checkedFile.error
      : quota &&
          Math.ceil(checkedFile.durationSeconds) > quota.maxDurationSeconds
        ? `This recording exceeds the ${quota.maxDurationSeconds}-second limit. Choose a shorter recording.`
        : cloning &&
            !capabilities?.voiceCloning?.singleVoiceTest &&
            checkedFile.audioDurationSeconds < 10
          ? "This recording has less than 10 seconds of audio. Choose a preset voice or select a recording with 10–30 seconds of clear speech from the same speaker."
          : "");
  const formatError =
    validFile &&
    capabilities &&
    (!isVideoFile &&
    !capabilities.acceptedContentTypes.includes(validFile.contentType)
      ? "The dubbing service doesn’t accept this audio format. Export an MP3 or PCM WAV and try again."
      : validFile.requiresAacCopy &&
          (separateSource ||
            !capabilities.acceptedContentTypes.includes("audio/mp4"))
        ? "This browser can copy the AAC track but can’t decode it for these settings. Try another browser or use a video with a decodable audio track."
        : "");
  const creditError =
    quota &&
    minimumRecordingCredits !== null &&
    minimumRecordingCredits > quota.availableCredits
      ? `This recording needs at least ${minimumRecordingCredits} credits. You have ${quota.availableCredits}. Choose a shorter recording or add credits.`
      : "";
  return {
    estimatedCredits,
    creditError,
    error: mediaError || formatError || creditError,
  };
}
