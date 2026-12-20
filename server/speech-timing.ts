import { speechTempo } from "./media";

interface SpeechSlot {
  start: number;
  end: number;
  speaker: number;
  seconds: number;
}

// Move shared boundaries only. Reserve breathing room, keep source pauses,
// and never let a borrowed interval propagate to a more distant sentence.
export function planSpeechTiming(slots: readonly SpeechSlot[]) {
  const planned = slots.map((s) => ({ ...s }));
  const size = slots.map((s) => s.end - s.start);
  const spare = slots.map((s, i) => Math.max(0, size[i] - s.seconds - 0.18));
  const need = slots.map((s, i) => Math.max(0, s.seconds - size[i]));
  const moves = slots.slice(1).map((right, i) => {
    const left = slots[i];
    const gap = right.start - left.end;
    if (left.speaker !== right.speaker || gap < 0 || gap > 0.25) return 0;
    const limit = Math.min(0.4, 0.12 * size[i], 0.12 * size[i + 1]);
    return (
      Math.min(need[i], spare[i + 1], limit) -
      Math.min(spare[i], need[i + 1], limit)
    );
  });
  // Two neighbors can compete for one pause or offer more time than needed.
  const scales = slots.map((_, i) => {
    const total = Math.abs(moves[i - 1] ?? 0) + Math.abs(moves[i] ?? 0);
    return total ? Math.min(1, (spare[i] + need[i]) / total) : 1;
  });
  for (const [i, move] of moves.entries()) {
    const shift = move * Math.min(scales[i], scales[i + 1]);
    planned[i].end += shift;
    planned[i + 1].start += shift;
  }
  return planned.map((s, i) => ({
    start: s.start,
    end: s.end,
    naturalSeconds: s.seconds,
    originalStart: slots[i].start,
    originalEnd: slots[i].end,
    tempo: speechTempo(s.seconds, s.end - s.start),
  }));
}
