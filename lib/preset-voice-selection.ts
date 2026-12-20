import { useSyncExternalStore } from "react";
import { languages } from "./catalog";
import type { PresetVoice } from "./preset-voices";

export interface VoiceChoice {
  id: PresetVoice;
  name: string;
}

export type SavedPresetVoice = VoiceChoice & { language: string };

interface PresetSelection {
  active: Partial<Record<string, VoiceChoice>>;
  saved: SavedPresetVoice[];
}

const event = "dubbingnow-preset-voice-changed";
const legacyPrefix = "dubbingnow.preset-voice.v1.";
const key = "dubbingnow.preset-voice.v2";
const languageCodes = new Set<string>(languages.map(({ code }) => code));

function isVoiceChoice(value: unknown): value is VoiceChoice {
  return (
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string"
  );
}

function parse<T>(value: string | null): T | null {
  try {
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(event, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(event, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function snapshot() {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored !== null) return stored;
    const legacy: PresetSelection = { active: {}, saved: [] };
    for (const { code } of languages) {
      const voice = parse(window.localStorage.getItem(legacyPrefix + code));
      if (!isVoiceChoice(voice)) continue;
      legacy.active[code] = voice;
      legacy.saved.push({ ...voice, language: code });
    }
    return JSON.stringify(legacy);
  } catch {
    return null;
  }
}

function parseSelection(value: string | null): PresetSelection {
  const preset = parse<Partial<PresetSelection>>(value);
  return {
    active: Object.fromEntries(
      Object.entries(preset?.active ?? {}).filter(
        ([language, voice]) =>
          languageCodes.has(language) && isVoiceChoice(voice),
      ),
    ),
    saved: Array.isArray(preset?.saved)
      ? preset.saved.filter(
          (voice) =>
            !!voice &&
            languageCodes.has(voice.language) &&
            isVoiceChoice(voice),
        )
      : [],
  };
}

function useSelection() {
  return parseSelection(useSyncExternalStore(subscribe, snapshot, () => null));
}

export function usePresetVoice(language: string): VoiceChoice | null {
  return useSelection().active[language] ?? null;
}

export function useSavedPresetVoices() {
  return useSelection().saved;
}

function write(selection: PresetSelection) {
  window.localStorage.setItem(key, JSON.stringify(selection));
  window.dispatchEvent(new Event(event));
}

export function savePresetVoice(language: string, voice: VoiceChoice | null) {
  const selection = parseSelection(snapshot());
  if (voice) {
    selection.active[language] = voice;
    selection.saved = [
      { ...voice, language },
      ...selection.saved.filter(
        (item) => item.language !== language || item.id !== voice.id,
      ),
    ];
  } else delete selection.active[language];
  write(selection);
}

export function removeSavedPresetVoice({ id, language }: SavedPresetVoice) {
  const selection = parseSelection(snapshot());
  selection.saved = selection.saved.filter(
    (item) => item.language !== language || item.id !== id,
  );
  if (selection.active[language]?.id === id) delete selection.active[language];
  write(selection);
}
