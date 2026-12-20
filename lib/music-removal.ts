import { mixTracks } from "./mix-tracks";
import { fetchSeedAudioTrack } from "./api/seed-audio";
import { mergeVideoAudio } from "./local-media";
import type { VideoTimeline } from "./local-media-types";

export async function renderWithoutMusic(
  video: File,
  timeline: VideoTimeline,
  result: { ticket: string; tracks: string[] },
  signal: AbortSignal,
) {
  const keep = result.tracks.flatMap((kind, index) =>
    kind === "speaker" || kind === "sfx" ? [index] : [],
  );
  if (!keep.length)
    throw new Error("The result contains no dialogue or effects to keep.");

  const audio = await mixTracks(
    keep.map((index) => ({
      load: () =>
        fetchSeedAudioTrack("separation", result.ticket, signal, index),
      offsetSeconds: timeline.audioOffsetSeconds,
      gain: 1,
    })),
    timeline.durationSeconds,
    signal,
  );
  return { audio, video: await mergeVideoAudio(video, audio, { signal }) };
}
