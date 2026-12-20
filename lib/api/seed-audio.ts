import { auth0Identity } from "../auth0";
import {
  seedAudioEndpoints,
  type SeedAudioSettings,
  type SeedAudioStatus,
  type SeedAudioWorkflow,
} from "../seed-audio";

async function authHeaders(): Promise<Record<string, string>> {
  if (typeof window === "undefined") return {};
  try {
    const id = await auth0Identity.getToken();
    if (id?.token) return { Authorization: `Bearer ${id.token}` };
  } catch {
    /* Fall through; server will ask user to sign in if required. */
  }
  return {};
}

async function request(path: string, init: RequestInit, withAuth = false) {
  const headers = new Headers(init.headers);
  if (withAuth) {
    const auth = await authHeaders();
    for (const [k, v] of Object.entries(auth)) headers.set(k, v);
  }
  const response = await fetch(path, {
    ...init,
    headers,
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.error?.message || "Could not reach Seed Audio. Try again shortly.",
    );
  }
  return response;
}

export async function seedAudioAvailable(
  workflow: SeedAudioWorkflow,
  signal: AbortSignal,
) {
  const response = await request(seedAudioEndpoints[workflow], { signal });
  const data = await response.json();
  return data.enabled === true;
}

function inferContentType(file: File, kind: "audio" | "video"): string {
  if (file.type) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith(".mp4")) return "video/mp4";
  if (name.endsWith(".mov")) return "video/quicktime";
  if (name.endsWith(".mp3")) return "audio/mpeg";
  if (name.endsWith(".wav")) return "audio/wav";
  return kind === "audio" ? "audio/wav" : "video/mp4";
}

export async function startSeedAudio(
  workflow: SeedAudioWorkflow,
  file: File,
  settings: SeedAudioSettings,
  signal: AbortSignal,
  durationSeconds?: number,
): Promise<string> {
  const kind = workflow === "separation" ? "audio" : "video";
  const isProd = process.env.NODE_ENV === "production";

  if (isProd) {
    const auth = await authHeaders();
    if (!auth.Authorization) {
      throw new Error("Please sign in to use this tool.");
    }
    const contentType = inferContentType(file, kind);
    const signRes = await request(
      "/api/seed-upload",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...auth },
        body: JSON.stringify({
          kind,
          contentType,
          sizeBytes: file.size,
        }),
        signal,
      },
      false,
    );
    const signed = (await signRes.json()) as {
      uploadUrl: string;
      headers: Record<string, string>;
      mediaUrl: string;
    };
    const putRes = await fetch(signed.uploadUrl, {
      method: "PUT",
      headers: signed.headers,
      body: file,
      signal,
    });
    if (!putRes.ok) {
      throw new Error("Could not upload media file. Please try again.");
    }
    const response = await request(
      seedAudioEndpoints[workflow],
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...auth },
        body: JSON.stringify({
          mediaUrl: signed.mediaUrl,
          filename: file.name,
          ...(typeof durationSeconds === "number" ? { durationSeconds } : {}),
          ...settings,
        }),
        signal,
      },
      false,
    );
    const data = await response.json();
    if (typeof data.ticket !== "string")
      throw new Error("Seed Audio did not return a task ticket.");
    return data.ticket;
  }

  const body = new FormData();
  body.set(kind, file);
  if (typeof durationSeconds === "number")
    body.set("durationSeconds", String(durationSeconds));
  for (const [field, value] of Object.entries(settings)) body.set(field, value);
  const response = await request(
    seedAudioEndpoints[workflow],
    {
      method: "POST",
      body,
      signal,
    },
    true,
  );
  const data = await response.json();
  if (typeof data.ticket !== "string")
    throw new Error("Seed Audio did not return a task ticket.");
  return data.ticket;
}

export async function seedAudioStatus(
  workflow: SeedAudioWorkflow,
  ticket: string,
  signal: AbortSignal,
): Promise<SeedAudioStatus> {
  const response = await request(
    `${seedAudioEndpoints[workflow]}?${new URLSearchParams({ job: ticket })}`,
    { signal },
    true,
  );
  return response.json();
}

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    signal.addEventListener("abort", abort, { once: true });
  });
}

export async function waitForSeedAudio(
  workflow: SeedAudioWorkflow,
  ticket: string,
  signal: AbortSignal,
  onProcessing?: () => void,
) {
  const deadline = Date.now() + 900_000;
  let interval = 3000;
  while (true) {
    const status = await seedAudioStatus(workflow, ticket, signal);
    if (status.state === "ready" || status.state === "failed") return status;
    if (status.state === "translating") onProcessing?.();
    if (Date.now() >= deadline)
      throw new Error(
        "Seed Audio is still working. Check the result again in a moment.",
      );
    await wait(interval, signal);
    interval = Math.min(interval + 1000, 8000);
  }
}

export function seedAudioTrackUrl(
  workflow: SeedAudioWorkflow,
  ticket: string,
  track = 0,
) {
  return `${seedAudioEndpoints[workflow]}?${new URLSearchParams({ job: ticket, audio: "1", track: String(track) })}`;
}

export async function fetchSeedAudioTrack(
  workflow: SeedAudioWorkflow,
  ticket: string,
  signal: AbortSignal,
  track = 0,
) {
  const response = await request(
    seedAudioTrackUrl(workflow, ticket, track),
    { signal },
    true,
  );
  return response.blob();
}

export interface SeedTaskItem {
  id: string;
  workflow: SeedAudioWorkflow;
  filename: string;
  targetLanguage: string | null;
  ticket: string;
  credits: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export async function listSeedTasks(
  signal?: AbortSignal,
): Promise<SeedTaskItem[]> {
  const auth = await authHeaders();
  if (!auth.Authorization) return [];
  const response = await fetch("/api/seed-tasks", {
    headers: auth,
    cache: "no-store",
    signal,
  });
  if (!response.ok) return [];
  const data = (await response.json().catch(() => null)) as {
    items?: SeedTaskItem[];
  } | null;
  return Array.isArray(data?.items) ? data.items : [];
}
