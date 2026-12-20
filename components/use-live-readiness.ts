"use client";

import { useEffect, useState } from "react";
import { liveOnly } from "@/lib/workbench-mode";

// The local live runner always has a standalone Worker. A deployed queue does not.
export function useLiveReadiness() {
  const [attempt, retry] = useState(0);
  const [state, setState] = useState(liveOnly ? "checking" : "ready");
  useEffect(() => {
    if (!liveOnly) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(8000),
    ]);
    fetch("/v1/ready", { cache: "no-store", signal })
      .then(async (response) => {
        const health = await response.json();
        if (!controller.signal.aborted)
          setState(
            !health.worker
              ? "The dubbing worker is offline. Check the local worker and retry."
              : !response.ok
                ? "The dubbing service is unavailable. Check storage and provider configuration."
                : "ready",
          );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState(
            "Couldn’t reach the dubbing service. Check the connection and retry.",
          );
      });
    return () => controller.abort();
  }, [attempt]);
  return {
    checking: state === "checking",
    error: state === "checking" || state === "ready" ? "" : state,
    retry() {
      setState("checking");
      retry((value) => value + 1);
    },
  };
}
