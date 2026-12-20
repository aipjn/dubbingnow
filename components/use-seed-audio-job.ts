"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { errorMessage } from "@/lib/api/errors";
import {
  seedAudioAvailable,
  startSeedAudio,
  waitForSeedAudio,
} from "@/lib/api/seed-audio";
import type { SeedAudioSettings, SeedAudioWorkflow } from "@/lib/seed-audio";
import { flowOnly, isFixedDubbingFixture } from "@/lib/workbench-mode";

export function useSeedAudioJob(
  workflow: SeedAudioWorkflow,
  fixedFixture: boolean,
) {
  const [availability, setAvailability] = useState<boolean | null>(null);
  const [attempt, retry] = useState(0);
  const [unavailable, setUnavailable] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeKey = `dubbingnow.seed-active.v1.${workflow}`;
  const requestedTicket =
    !flowOnly && !fixedFixture ? searchParams.get("ticket") || "" : "";
  const [resuming, setResuming] = useState(false);
  const [phase, setPhase] = useState("");
  const [ticket, setTicket] = useState("");
  const [ready, setReady] = useState<{ ticket: string; tracks: string[] }>();
  const [error, setError] = useState("");
  const activeRequest = useRef<AbortController | null>(null);

  function readActiveTicket(): string {
    if (typeof window === "undefined") return "";
    try {
      return window.sessionStorage.getItem(activeKey) || "";
    } catch {
      return "";
    }
  }
  function writeActiveTicket(value: string) {
    if (typeof window === "undefined") return;
    try {
      if (value) window.sessionStorage.setItem(activeKey, value);
      else window.sessionStorage.removeItem(activeKey);
    } catch {
      /* Ignore storage quota/privacy errors. */
    }
  }

  useEffect(() => {
    if (flowOnly || fixedFixture || isFixedDubbingFixture()) {
      activeRequest.current?.abort();
      return;
    }
    const controller = new AbortController();
    setAvailability(null);
    setUnavailable("");
    void seedAudioAvailable(
      workflow,
      AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
    ).then(
      (value) => {
        if (controller.signal.aborted) return;
        setAvailability(value);
        if (!value)
          setUnavailable(
            process.env.NODE_ENV === "development"
              ? "Live processing is off. Configure KIE_API_KEY in .env.local and restart the service."
              : "Live processing is unavailable. Please try again later.",
          );
      },
      () => {
        if (controller.signal.aborted) return;
        setAvailability(false);
        setUnavailable(
          "Couldn’t check service availability. Check your connection.",
        );
      },
    );
    return () => controller.abort();
  }, [fixedFixture, workflow, attempt]);

  // Recover a saved (?ticket=...) OR in-progress (sessionStorage activeKey) Seed Audio task.
  useEffect(() => {
    if (flowOnly || fixedFixture || isFixedDubbingFixture()) return;
    const activeTicket = requestedTicket ? "" : readActiveTicket();
    const targetTicket = requestedTicket || activeTicket;
    if (!targetTicket) {
      if (ready && ticket) {
        setTicket("");
        setReady(undefined);
        setError("");
      }
      return;
    }
    if (ready?.ticket === targetTicket) return;
    const controller = new AbortController();
    setResuming(true);
    setTicket(targetTicket);
    setReady(undefined);
    setPhase(
      activeTicket ? "Processing with Seed Audio…" : "Loading saved result…",
    );
    setError("");
    void waitForSeedAudio(workflow, targetTicket, controller.signal, () =>
      setPhase("Processing with Seed Audio…"),
    )
      .then((status) => {
        if (controller.signal.aborted) return;
        writeActiveTicket("");
        if (status.state === "failed") {
          setTicket("");
          setError(status.message || "This task failed.");
          return;
        }
        if (status.state === "ready") {
          setReady({ ticket: targetTicket, tracks: status.tracks ?? [] });
          if (activeTicket && typeof window !== "undefined") {
            const url = new URL(window.location.href);
            if (url.searchParams.get("ticket") !== targetTicket) {
              url.searchParams.set("ticket", targetTicket);
              router.replace(url.pathname + url.search + url.hash, {
                scroll: false,
              });
            }
          }
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          writeActiveTicket("");
          setTicket("");
          setError(errorMessage(cause));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setPhase("");
          setResuming(false);
        }
      });
    return () => controller.abort();
  }, [fixedFixture, requestedTicket, workflow]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  function reset() {
    activeRequest.current?.abort();
    writeActiveTicket("");
    setTicket("");
    setReady(undefined);
    setError("");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("ticket")) {
        url.searchParams.delete("ticket");
        router.replace(url.pathname + url.search + url.hash, { scroll: false });
      }
    }
  }

  async function run({
    file,
    settings,
    durationSeconds,
    prepare,
    onTicket,
    finish,
  }: {
    file: File;
    settings: SeedAudioSettings;
    durationSeconds?: number;
    prepare?: (signal: AbortSignal) => Promise<File>;
    onTicket?: (ticket: string) => void;
    finish?: (
      result: { ticket: string; tracks: string[] },
      signal: AbortSignal,
    ) => Promise<void>;
  }) {
    if (
      flowOnly ||
      fixedFixture ||
      availability !== true ||
      activeRequest.current
    )
      return;
    let current = ticket;
    const controller = new AbortController();
    activeRequest.current = controller;
    const { signal } = controller;
    setError("");
    let stage = prepare ? "Audio extraction" : "Upload";
    try {
      if (!current) {
        if (prepare) setPhase("Extracting the audio track…");
        const upload = prepare ? await prepare(signal) : file;
        signal.throwIfAborted();
        stage = "Upload";
        setPhase("Uploading media…");
        current = await startSeedAudio(
          workflow,
          upload,
          settings,
          signal,
          durationSeconds,
        );
        signal.throwIfAborted();
        setTicket(current);
        writeActiveTicket(current);
        onTicket?.(current);
      }
      let result = ready;
      if (result?.ticket !== current) {
        stage = "Checking task status";
        setPhase("Waiting for Seed Audio…");
        const status = await waitForSeedAudio(workflow, current, signal, () =>
          setPhase("Processing with Seed Audio…"),
        );
        signal.throwIfAborted();
        writeActiveTicket("");
        if (status.state === "failed") {
          stage = "Audio processing";
          setTicket("");
          throw new Error(status.message);
        }
        if (workflow === "separation" && !status.tracks?.length)
          throw new Error(
            "No audio tracks were returned. Check the result again.",
          );
        result = { ticket: current, tracks: status.tracks ?? [] };
        setReady(result);
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (url.searchParams.get("ticket") !== current) {
            url.searchParams.set("ticket", current);
            router.replace(url.pathname + url.search + url.hash, {
              scroll: false,
            });
          }
        }
      }
      if (finish) {
        stage = "Video export";
        setPhase("Combining video and audio…");
        await finish(result, signal);
      }
    } catch (cause) {
      if (!signal.aborted) {
        writeActiveTicket("");
        setError(`${stage} stopped. ${errorMessage(cause)}`);
      }
    } finally {
      activeRequest.current = null;
      setPhase("");
    }
  }

  return {
    unavailable,
    checkAgain: () => retry((value) => value + 1),
    status: availability === null ? "Checking service availability…" : "",
    enabled: availability === true,
    loadingSaved: Boolean(
      (resuming || (requestedTicket && ready?.ticket !== requestedTicket)) &&
        !error,
    ),
    phase,
    ticket,
    ready,
    error,
    setError,
    reset,
    run,
  };
}
