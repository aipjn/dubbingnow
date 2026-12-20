"use client";

import { useEffect, useRef, useState } from "react";
import {
  fetchSeedAudioTrack,
  seedAudioAvailable,
  startSeedAudio,
  waitForSeedAudio,
} from "@/lib/api/seed-audio";
import {
  separationInput,
  separationSample,
  separationTracks,
} from "@/lib/audio-separation";
import { seedToolsEnabled } from "@/lib/catalog";
import { isFixedDubbingFixture } from "@/lib/workbench-mode";

type SeparationRecord = {
  ticket: string;
  sourceHash?: string;
  tracks?: string[];
  id?: string;
};

function readSeparation(
  storage: Storage | undefined,
  key: string,
): SeparationRecord | undefined {
  try {
    const item = JSON.parse(storage?.getItem(key) || "null");
    return typeof item?.ticket === "string" ? item : undefined;
  } catch {
    return undefined;
  }
}

export function useDubbingSeparation({
  fixedFixture,
  requested,
  completedId,
  storage,
  storageKey,
}: {
  fixedFixture: boolean;
  requested: boolean;
  completedId?: string;
  storage?: Storage;
  storageKey: string;
}) {
  const [record, setRecord] = useState(() =>
    seedToolsEnabled ? readSeparation(storage, storageKey) : undefined,
  );
  const currentRecord = useRef(record);
  const [availability, setAvailability] = useState<boolean | null>(null);

  useEffect(() => {
    if (!requested || fixedFixture || isFixedDubbingFixture()) return;
    const controller = new AbortController();
    void seedAudioAvailable("separation", controller.signal).then(
      (available) => {
        if (!controller.signal.aborted) setAvailability(available);
      },
      () => {
        if (!controller.signal.aborted) setAvailability(false);
      },
    );
    return () => controller.abort();
  }, [fixedFixture, requested]);

  function remember(next?: SeparationRecord) {
    currentRecord.current = next;
    setRecord(next);
    try {
      if (next) storage?.setItem(storageKey, JSON.stringify(next));
      else storage?.removeItem(storageKey);
    } catch {
      // Storage is optional for keeping the current attempt usable.
    }
  }

  useEffect(() => {
    if (
      fixedFixture ||
      !completedId ||
      record?.id !== completedId ||
      record.tracks
    )
      return;
    const controller = new AbortController();
    void waitForSeedAudio("separation", record.ticket, controller.signal)
      .then((status) => {
        if (
          !controller.signal.aborted &&
          currentRecord.current === record &&
          status.state === "ready"
        )
          remember({ ...record, tracks: status.tracks });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [completedId, fixedFixture, record, storage, storageKey]);

  async function prepareDialogue(
    file: File,
    sourceHash: string,
    signal: AbortSignal,
  ) {
    if (availability !== true)
      throw new Error(
        "Audio separation is unavailable. Uncheck Separate source audio to dub the original mix.",
      );
    let item = currentRecord.current;
    if (!item || item.sourceHash !== sourceHash) {
      const source = await separationInput(file, signal);
      const ticket = await startSeedAudio("separation", source, {}, signal);
      item = { sourceHash, ticket };
      remember(item);
    }
    if (!item.tracks) {
      const result = await waitForSeedAudio("separation", item.ticket, signal);
      if (result.state === "failed") {
        remember();
        throw new Error(result.message);
      }
      item = { ...item, tracks: result.tracks };
      remember(item);
    }
    const tracks = item.tracks || [];
    const dialogue = tracks.indexOf("speaker");
    if (dialogue < 0)
      throw new Error("Audio separation found no dialogue track to dub.");
    if (tracks.lastIndexOf("speaker") !== dialogue)
      throw new Error(
        "Audio separation returned multiple dialogue tracks. Use a recording with a single speaker.",
      );
    const audio = await fetchSeedAudioTrack(
      "separation",
      item.ticket,
      signal,
      dialogue,
    );
    return {
      file: new File(
        [audio],
        `${file.name.replace(/\.[^.]+$/, "")}-dialogue.wav`,
        { type: "audio/wav" },
      ),
      ticket: item.ticket,
    };
  }

  function attach(id: string, ticket?: string) {
    const active = currentRecord.current;
    if (active && active.ticket === ticket) remember({ ...active, id });
  }

  const tracks = fixedFixture
    ? requested && completedId
      ? separationSample.tracks
      : undefined
    : completedId && record?.id === completedId && record.tracks
      ? separationTracks({ ticket: record.ticket, tracks: record.tracks })
      : undefined;

  return {
    tracks,
    availability,
    prepareDialogue,
    attach,
    reset: () => remember(),
  };
}
