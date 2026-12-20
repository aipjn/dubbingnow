import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { ApiError } from "@/lib/api/errors";
import { validateFile } from "@/lib/media";
import {
  seedAudioMaxBytes,
  seedVideoMaxBytes,
  voiceoverScriptMaxLength,
  type SeedAudioWorkflow,
} from "@/lib/seed-audio";
import { videoTranslationLanguages } from "@/lib/video-translation";
import { getBackend } from "./backend";
import { BackendError, requireValue } from "./errors";
import { SeedAudio } from "./providers/seed-audio";

const noStore = { "Cache-Control": "no-store" };
const allowedHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
const targetLanguages = new Set<string>(
  videoTranslationLanguages.map(({ code }) => code),
);

const workflowRates: Record<
  SeedAudioWorkflow,
  { perMinute: number; minimum: number; label: string }
> = {
  separation: { perMinute: 5, minimum: 2, label: "Audio separation" },
  translation: { perMinute: 30, minimum: 5, label: "Video translation" },
  voiceover: { perMinute: 40, minimum: 5, label: "AI voiceover" },
};

export function estimateSeedCredits(
  workflow: SeedAudioWorkflow,
  durationSeconds?: number,
): number {
  const { perMinute, minimum } = workflowRates[workflow];
  const secs =
    typeof durationSeconds === "number" &&
    Number.isFinite(durationSeconds) &&
    durationSeconds > 0
      ? Math.min(Math.ceil(durationSeconds), 600)
      : 60;
  return Math.max(minimum, Math.ceil((secs * perMinute) / 60));
}

// Next normalizes loopback IPs to localhost in request.url. Bind Origin to
// the actual HTTP Host, keeping the protocol, port and loopback allowlist.
export function sameLocalOrigin(url: URL, headers: Headers) {
  const host = headers.get("host");
  if (!host || !allowedHosts.has(url.hostname)) return false;
  const suffix = url.port ? `:${url.port}` : "";
  return (
    [...allowedHosts].some((hostname) => host === hostname + suffix) &&
    headers.get("origin") === `${url.protocol}//${host}`
  );
}

function isLocalDevRequest(url: URL) {
  return (
    process.env.NODE_ENV === "development" && allowedHosts.has(url.hostname)
  );
}

function configuredKey() {
  return process.env.KIE_API_KEY?.trim() || undefined;
}

function failure(error: unknown) {
  const known = error instanceof BackendError || error instanceof ApiError;
  return Response.json(
    {
      error: {
        message: known
          ? error.message
          : "Could not reach Seed Audio. Try again shortly.",
      },
    },
    { status: known ? error.status || 400 : 502, headers: noStore },
  );
}

export function createSeedAudioRoute(workflow: SeedAudioWorkflow) {
  const kind = workflow === "separation" ? "audio" : "video";
  const maxBytes = kind === "audio" ? seedAudioMaxBytes : seedVideoMaxBytes;
  const sizeMessage = `Choose a ${kind === "audio" ? "recording" : "video"} up to ${maxBytes / 1_000_000} MB.`;

  function sign(job: string, secret: string) {
    const scope =
      workflow === "translation"
        ? "video-translation"
        : `seed-audio:${workflow}`;
    return createHmac("sha256", secret)
      .update(`${scope}:${job}`)
      .digest("base64url");
  }

  function readTicket(ticket: string, secret: string) {
    const parts = /^([\w-]{1,128})\.(\d{13})\.([\w-]{43})$/.exec(ticket);
    requireValue(
      parts && Number(parts[2]) >= Date.now(),
      "INVALID_REQUEST",
      "This task link has expired.",
    );
    const [, id, expiry, signature] = parts;
    requireValue(
      timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(sign(`${id}.${expiry}`, secret)),
      ),
      "INVALID_REQUEST",
      "This task link is invalid.",
    );
    return id;
  }

  async function POST(request: Request) {
    const url = new URL(request.url);
    const localDev = isLocalDevRequest(url);
    const key = configuredKey();
    let billedJobId: string | null = null;
    try {
      requireValue(
        key,
        "SERVICE_UNAVAILABLE",
        "Seed Audio is unavailable in this environment.",
        503,
      );

      let backend: ReturnType<typeof getBackend> | null = null;
      let actor: Awaited<
        ReturnType<ReturnType<typeof getBackend>["authenticateUser"]>
      > | null = null;

      if (localDev) {
        requireValue(
          sameLocalOrigin(url, request.headers),
          "FORBIDDEN",
          "Open the tool on this site.",
          403,
        );
      } else {
        backend = getBackend();
        const origin = request.headers.get("origin");
        if (origin) {
          requireValue(
            backend.config.allowedOrigins.includes(origin),
            "FORBIDDEN",
            "Open the tool on this site.",
            403,
          );
        }
        actor = await backend.authenticateUser(request);
      }

      const contentType = request.headers.get("content-type") || "";
      const provider = new SeedAudio(key, workflow);
      let mediaUrl = "";
      let filename = `${workflow}.${kind === "audio" ? "wav" : "mp4"}`;
      let target: unknown;
      let script: unknown;
      let durationSeconds: number | undefined;

      if (contentType.includes("application/json")) {
        const body = (await request.json().catch(() => null)) as {
          mediaUrl?: unknown;
          filename?: unknown;
          targetLanguage?: unknown;
          script?: unknown;
          durationSeconds?: unknown;
        } | null;
        requireValue(
          typeof body?.mediaUrl === "string" &&
            /^https:\/\/.+r2\.cloudflarestorage\.com\//i.test(body.mediaUrl),
          "INVALID_REQUEST",
          "Invalid uploaded media reference.",
        );
        mediaUrl = body.mediaUrl;
        if (typeof body.filename === "string" && body.filename.trim())
          filename = body.filename.trim();
        target = body.targetLanguage;
        script = body.script;
        durationSeconds =
          typeof body.durationSeconds === "number"
            ? body.durationSeconds
            : undefined;
      } else {
        requireValue(
          contentType.startsWith("multipart/form-data;"),
          "INVALID_REQUEST",
          "Choose a media file.",
        );
        const bodyBytes = Number(request.headers.get("content-length"));
        requireValue(
          bodyBytes > 0 && bodyBytes <= maxBytes + 65_536,
          "FILE_TOO_LARGE",
          sizeMessage,
          413,
        );
        const form = await request.formData();
        const file = form.get(kind);
        target = form.get("targetLanguage");
        script = form.get("script");
        const rawDur = form.get("durationSeconds");
        if (typeof rawDur === "string" && rawDur.trim()) {
          const parsed = Number(rawDur);
          if (Number.isFinite(parsed) && parsed > 0) durationSeconds = parsed;
        }
        requireValue(
          file instanceof File,
          "INVALID_REQUEST",
          "Choose a media file.",
        );
        const fileType = validateFile(file, kind, maxBytes);
        if (kind === "audio")
          requireValue(
            fileType === "audio/mpeg" || fileType === "audio/wav",
            "UNSUPPORTED_MEDIA",
            "Choose an MP3 or WAV recording.",
          );
        if (file.name) filename = file.name;
        mediaUrl = await provider.upload(file, request.signal);
      }

      if (workflow === "translation")
        requireValue(
          typeof target === "string" && targetLanguages.has(target),
          "INVALID_REQUEST",
          "Choose a supported target language.",
        );
      if (workflow === "voiceover")
        requireValue(
          typeof script === "string" &&
            script.trim() &&
            script.length <= voiceoverScriptMaxLength,
          "INVALID_REQUEST",
          `Enter a narration script up to ${voiceoverScriptMaxLength} characters.`,
        );

      const input =
        workflow === "separation"
          ? { audio_url: mediaUrl }
          : workflow === "voiceover"
            ? {
                video_url: mediaUrl,
                prompt: `Add one narrator to this video. The narrator says: ${JSON.stringify(String(script).trim())}. Fit the narration to the video. Use only the speaking voice.`,
              }
            : { video_url: mediaUrl, target_language: String(target) };

      let creditsCharged = 0;
      if (backend && actor) {
        creditsCharged = estimateSeedCredits(workflow, durationSeconds);
        const preJobId = `seed:${workflow}:${randomUUID()}`;
        await backend.store.chargeSeedCredits(actor, {
          jobId: preJobId,
          credits: creditsCharged,
          note: `${workflowRates[workflow].label} (${creditsCharged} credits)`,
        });
        billedJobId = preJobId;
      }

      const taskId = await provider.submit(input, request.signal);
      const signingKey = backend?.config.signingSecret || key;
      const job = `${taskId}.${Date.now() + 30 * 86_400_000}`;
      const signedTicket = `${job}.${sign(job, signingKey)}`;
      if (backend && actor) {
        try {
          await backend.store.saveSeedTask(actor, {
            id: taskId,
            workflow,
            filename,
            targetLanguage: typeof target === "string" ? target : undefined,
            ticket: signedTicket,
            credits: creditsCharged,
          });
        } catch {
          /* Non-blocking history write; task already submitted. */
        }
      }
      billedJobId = null;
      return Response.json(
        { ticket: signedTicket, creditsCharged },
        { status: 202, headers: noStore },
      );
    } catch (error) {
      if (billedJobId) {
        try {
          await getBackend().store.refundSeedCredits(
            billedJobId,
            `${workflowRates[workflow].label} failed — credits refunded`,
          );
        } catch {
          /* Best-effort refund on submit failure. */
        }
      }
      return failure(error);
    }
  }

  async function GET(request: Request) {
    const url = new URL(request.url);
    const localDev = isLocalDevRequest(url);
    const key = configuredKey();
    const ticket = url.searchParams.get("job");
    if (ticket === null)
      return Response.json({ enabled: Boolean(key) }, { headers: noStore });

    try {
      requireValue(
        key,
        "SERVICE_UNAVAILABLE",
        "Seed Audio is unavailable in this environment.",
        503,
      );
      const wantsAudio = url.searchParams.get("audio") === "1";
      let signingKey = key;
      let backend: ReturnType<typeof getBackend> | null = null;
      if (!localDev) {
        backend = getBackend();
        // Browser <audio> / <a download> requests cannot attach Bearer headers;
        // the HMAC-signed ticket (verified below) authorizes audio downloads.
        if (!wantsAudio) await backend.authenticateUser(request);
        signingKey = backend.config.signingSecret || key;
      }
      const taskId = readTicket(ticket, signingKey);
      const provider = new SeedAudio(key, workflow);
      const status = await provider.status(taskId, request.signal);
      if (backend && (status.state === "ready" || status.state === "failed")) {
        try {
          await backend.store.updateSeedTaskStatus(taskId, status.state);
        } catch {
          /* Non-blocking status sync. */
        }
      }
      if (wantsAudio)
        requireValue(
          status.state === "ready",
          "INVALID_REQUEST",
          "The audio is still being generated.",
          409,
        );
      if (status.state !== "ready")
        return Response.json(status, { headers: noStore });
      if (!wantsAudio)
        return Response.json(
          { state: "ready", tracks: status.tracks.map(({ kind }) => kind) },
          { headers: noStore },
        );

      const index = Number(url.searchParams.get("track") ?? 0);
      const track = Number.isInteger(index) ? status.tracks[index] : undefined;
      requireValue(
        track,
        "INVALID_REQUEST",
        "This audio track isn't available.",
        400,
      );
      const audio = await provider.download(track.url, request.signal);
      return new Response(audio, {
        headers: {
          ...noStore,
          "Content-Type": "audio/wav",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (error) {
      return failure(error);
    }
  }

  return { GET, POST };
}
