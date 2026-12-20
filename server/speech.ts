import { z } from "zod";
import { languages } from "../lib/catalog";
import { isFishPresetVoice, type PresetVoice } from "../lib/preset-voices";
import { speechLimit, speechSpeeds, type SpeechRequest } from "../lib/speech";
import type { ServerConfig } from "./config";
import { BackendError, requireValue } from "./errors";
import { isPresetVoice, supportsPresetLanguage } from "./preset-voice-catalog";
import { speechProvider } from "./providers";

export const speechBody = z
  .object({
    voice: z.custom<PresetVoice>(isPresetVoice),
    language: z.string().min(2).max(24),
    speed: z.literal(speechSpeeds).optional(),
    text: z.string().max(speechLimit).trim().min(1),
  })
  .strict()
  .refine(({ voice, speed }) => speed === undefined || isFishPresetVoice(voice))
  .refine(({ voice, language }) =>
    isFishPresetVoice(voice)
      ? supportsPresetLanguage(voice, language)
      : languages.some((l) => l.code === language),
  );

export function speechAccess(config: ServerConfig) {
  return {
    gemini: !!config.googleKey,
    fish: !!config.fishKey,
    guest:
      process.env.NODE_ENV === "development" &&
      config.persistence === "local" &&
      process.env.NEXT_PUBLIC_WORKBENCH_MODE === "live",
  };
}

export async function generateSpeech(
  config: ServerConfig,
  input: SpeechRequest,
  signal: AbortSignal,
) {
  const { voice, language, text } = input;
  const provider = speechProvider(
    config,
    "preset",
    undefined,
    undefined,
    voice,
    input.speed,
  );
  const timeout = AbortSignal.timeout(90000);
  const wav = await provider
    .speak(
      text,
      0,
      "standard",
      language,
      AbortSignal.any([signal, timeout]),
      "neutral",
      undefined,
      voice,
    )
    .catch(() => {
      throw new BackendError(
        "PROCESSING_FAILED",
        timeout.aborted
          ? "Speech generation timed out. Try a shorter passage."
          : "Speech generation failed. Try again or choose another voice.",
        502,
        true,
      );
    });
  requireValue(
    wav.length > 44 &&
      wav.toString("ascii", 0, 4) === "RIFF" &&
      wav.toString("ascii", 8, 12) === "WAVE",
    "PROCESSING_FAILED",
    "No playable WAV was returned. Try a shorter passage.",
    502,
  );
  return new Response(new Uint8Array(wav), {
    headers: {
      "Content-Type": "audio/wav",
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="speech.wav"',
    },
  });
}
