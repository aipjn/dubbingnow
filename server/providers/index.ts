import type { SpeechSpeed } from "../../lib/speech";
import type { ServerConfig } from "../config";
import { GoogleProvider, type SpeechProvider } from "./google";
import { FishDubbingProvider, FishPresetProvider } from "./fish";
import type { PipelineMetrics } from "../pipeline-metrics";
import { isFishPresetVoice, type PresetVoice } from "../../lib/preset-voices";
export function speechProvider(
  config: ServerConfig,
  mode: "clone" | "preset",
  observe?: PipelineMetrics["observe"],
  scope?: { owner: string; jobId: string },
  presetVoice?: PresetVoice,
  speed?: SpeechSpeed,
): SpeechProvider {
  if (mode === "preset" && isFishPresetVoice(presetVoice))
    return new FishPresetProvider(
      config,
      presetVoice.slice("fish:".length),
      observe,
      speed,
    );
  return mode === "clone" && config.cloneProvider === "fish"
    ? new FishDubbingProvider(config, fetch, observe, scope)
    : new GoogleProvider(config, fetch, observe);
}
