import { randomUUID } from "node:crypto";
import { seedAudioMaxBytes, seedVideoMaxBytes } from "@/lib/seed-audio";
import { getBackend } from "@/server/backend";
import { R2Storage } from "@/server/cloudflare/r2";
import { BackendError, requireValue } from "@/server/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = new Set([
  "video/mp4",
  "video/quicktime",
  "audio/mpeg",
  "audio/wav",
]);

export async function POST(request: Request) {
  try {
    const backend = getBackend();
    await backend.authenticateUser(request);
    const origin = request.headers.get("origin");
    if (origin) {
      requireValue(
        backend.config.allowedOrigins.includes(origin),
        "FORBIDDEN",
        "Open the tool on this site.",
        403,
      );
    }
    const body = (await request.json().catch(() => null)) as {
      kind?: unknown;
      contentType?: unknown;
      sizeBytes?: unknown;
    } | null;
    const kind = body?.kind === "audio" ? "audio" : "video";
    const contentType =
      typeof body?.contentType === "string" ? body.contentType.trim() : "";
    const sizeBytes = Number(body?.sizeBytes);
    const maxBytes = kind === "audio" ? seedAudioMaxBytes : seedVideoMaxBytes;
    requireValue(
      allowedTypes.has(contentType),
      "UNSUPPORTED_MEDIA",
      "Choose an MP4, MOV, MP3, or WAV file.",
      400,
    );
    requireValue(
      Number.isSafeInteger(sizeBytes) && sizeBytes > 0 && sizeBytes <= maxBytes,
      "FILE_TOO_LARGE",
      `Choose a ${kind === "audio" ? "recording" : "video"} up to ${maxBytes / 1_000_000} MB.`,
      413,
    );
    const r2 = new R2Storage(backend.config);
    const signed = await r2.seedUploadUrls(
      randomUUID(),
      contentType,
      sizeBytes,
    );
    return Response.json(signed, {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const known = error instanceof BackendError;
    return Response.json(
      {
        error: {
          message: known
            ? error.message
            : "Could not prepare upload. Please try again shortly.",
        },
      },
      {
        status: known ? error.status || 400 : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
