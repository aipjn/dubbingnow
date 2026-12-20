export const seedAudioEndpoints = {
  translation: "/api/video-translation",
  separation: "/api/audio-separation",
  voiceover: "/api/ai-voiceover",
};

export type SeedAudioWorkflow = keyof typeof seedAudioEndpoints;

export type SeedAudioSettings =
  { targetLanguage: string } | { script: string } | Record<string, never>;

export const seedVideoMaxBytes = 200_000_000;
export const seedAudioMaxBytes = 90_000_000;
export const voiceoverScriptMaxLength = 4500;

export type SeedAudioStatus =
  | { state: "queued" | "translating" }
  | { state: "ready"; tracks: string[] }
  | { state: "failed"; message: string };
