"use client";
import { useEffect, useState } from "react";

// Preview a saved result without touching the live submission or recovery path.
export function useFlowPreview(enabled: boolean) {
  const [phase, setPhase] = useState<"idle" | "processing" | "ready">("idle");
  useEffect(() => {
    if (!enabled) setPhase("idle");
    if (!enabled || phase !== "processing") return;
    const timer = setTimeout(() => setPhase("ready"), 850);
    return () => clearTimeout(timer);
  }, [enabled, phase]);
  return {
    ready: enabled && phase === "ready",
    running: enabled && phase === "processing",
    start: () => setPhase("processing"),
    reset: () => setPhase("idle"),
  };
}
