import type { PresetVoice } from "./preset-voices";
export const speechLimit = 400;
export const speechSpeeds = [0.8, 0.9, 1, 1.1, 1.2] as const;
export type SpeechSpeed = (typeof speechSpeeds)[number];
export type SpeechRequest = {
  speed?: SpeechSpeed;
  voice: PresetVoice;
  language: string;
  text: string;
};
export function speechIssue(text: string) {
  if (!text.trim()) return "Enter the text you want this voice to read.";
  if (text.length > speechLimit)
    return "Shorten your text to " + speechLimit + " characters or fewer.";
  return "";
}
function sampleSpeech({ voice, language }: SpeechRequest) {
  const name = voice.startsWith("fish:") ? "kore" : voice.toLowerCase();
  return (
    "/demo/preset-voices/" + (language === "zh" ? "zh/" : "") + name + ".mp3"
  );
}

export async function loadSampleSpeech(
  input: SpeechRequest,
  signal?: AbortSignal,
) {
  const result = await fetch(sampleSpeech(input), { signal });
  if (!result.ok) throw new Error("The sample audio is unavailable.");
  return result.blob();
}
