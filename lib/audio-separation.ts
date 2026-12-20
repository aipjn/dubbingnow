import { seedAudioTrackUrl } from "./api/seed-audio";
import { extractVideoAudio, prepareAudioForSeparation } from "./local-media";
import { validateFile } from "./media";
import { seedAudioMaxBytes } from "./seed-audio";

export interface SeparatedTrack {
  name: string;
  url: string;
  filename: string;
}

export const separationMaxSeconds = 360;

export const separationSample = {
  audio: "/demo/separation-mix.wav",
  audioWithoutMusic: "/demo/separation-without-music.wav",
  video: "/demo/separation-mix.mp4",
  videoWithoutMusic: "/demo/separation-without-music.mp4",
  tracks: [
    {
      name: "Dialogue",
      url: "/demo/separation-dialogue.wav",
      filename: "dialogue.wav",
    },
    { name: "Music", url: "/demo/separation-music.wav", filename: "music.wav" },
    {
      name: "Sound effects",
      url: "/demo/separation-effects.wav",
      filename: "sound-effects.wav",
    },
  ],
};

const layerNames: ReadonlyMap<string, string> = new Map([
  ["speaker", "Dialogue"],
  ["bgm", "Music"],
  ["sfx", "Sound effects"],
]);

export function separationTracks(result: {
  ticket: string;
  tracks: string[];
}): SeparatedTrack[] {
  return result.tracks.map((kind, index) => ({
    name: layerNames.get(kind) || `Track ${index + 1}`,
    url: seedAudioTrackUrl("separation", result.ticket, index),
    filename: `track-${index + 1}.wav`,
  }));
}

export async function separationInput(file: File, signal: AbortSignal) {
  if (/\.(mp4|mov)$/i.test(file.name)) {
    return (await extractAudioForSeparation(file, signal)).file;
  }
  let input = file;
  if (/\.m4a$/i.test(file.name)) {
    const audio = await prepareAudioForSeparation(file, signal);
    input = new File([audio.buffer], audio.filename, {
      type: audio.contentType,
    });
  }
  validateFile(input, "audio", seedAudioMaxBytes);
  return input;
}

export async function extractAudioForSeparation(
  video: File,
  signal: AbortSignal,
) {
  const { buffer, filename, contentType, timeline } = await extractVideoAudio(
    video,
    {
      preferM4a: false,
      maxDurationSeconds: separationMaxSeconds,
      signal,
    },
  );
  const file = new File([buffer], filename, { type: contentType });
  validateFile(file, "audio", seedAudioMaxBytes);
  return { file, timeline };
}
