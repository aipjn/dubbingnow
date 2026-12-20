import fishCatalog from "../public/demo/fish-voices.json";
import { presetVoiceIds, type PresetVoice } from "../lib/preset-voices";

const fishVoices = new Map(fishCatalog.map((voice) => [voice.id, voice]));
const geminiVoices = new Set<string>(presetVoiceIds);

export function isPresetVoice(id: unknown): id is PresetVoice {
  return typeof id === "string" && (geminiVoices.has(id) || fishVoices.has(id));
}

export function supportsPresetLanguage(
  id: PresetVoice | undefined,
  language: string,
) {
  const fishVoice = id && fishVoices.get(id);
  return !fishVoice || fishVoice.languages.includes(language);
}

export function presetVoiceName(id: PresetVoice) {
  return fishVoices.get(id)?.name ?? id;
}
