import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { SeedAudioWorkflow } from "../../lib/seed-audio";
import { BackendError } from "../errors";

const jobs = "https://api.kie.ai/api/v1/jobs";
export const seedAudioModels: Record<SeedAudioWorkflow, string> = {
  translation: "bytedance/seed-audio-1-5-video-dubbing",
  separation: "bytedance/seed-audio-1-5-audio-separation",
  voiceover: "bytedance/seed-audio-1-5-video-to-audio",
};
type SeedAudioInput =
  | { video_url: string; target_language: string }
  | { video_url: string; prompt: string }
  | { audio_url: string };
const taskIdPattern = /^[\w-]{1,128}$/;
const reply = z.object({ code: z.number(), data: z.unknown().optional() });
const taskReply = z.object({
  taskId: z.string().regex(taskIdPattern),
  model: z.string(),
  state: z.enum(["waiting", "queuing", "generating", "success", "fail"]),
  resultJson: z.string().nullable().optional(),
  failMsg: z.string().nullable().optional(),
});

function httpsUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const url = URL.parse(value);
  return url?.protocol === "https:" &&
    !url.username &&
    !url.password &&
    !url.port
    ? url
    : null;
}

export class SeedAudio {
  constructor(
    private readonly key: string,
    private readonly workflow: SeedAudioWorkflow,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  private async request<T>(
    url: string,
    init: RequestInit,
    schema: z.ZodType<T>,
  ) {
    const response = await this.fetcher(url, {
      ...init,
      cache: "no-store",
      redirect: "error",
      headers: { ...init.headers, Authorization: `Bearer ${this.key}` },
    });
    const parsed = reply.safeParse(await response.json().catch(() => null));
    const code = parsed.data?.code;
    if (
      code === 401 ||
      code === 402 ||
      response.status === 401 ||
      response.status === 402
    )
      throw new BackendError(
        "SERVICE_UNAVAILABLE",
        "Check the Kie API key and available credits.",
        503,
      );
    if (code === 422 || response.status === 422)
      throw new BackendError(
        "UNSUPPORTED_MEDIA",
        "Kie rejected the request. Check the media format and input requirements.",
        422,
      );
    if (code === 429 || response.status === 429)
      throw new BackendError(
        "RATE_LIMITED",
        "Kie is busy. Try again shortly.",
        429,
        true,
      );
    const data = schema.safeParse(parsed.data?.data);
    if (!response.ok || code !== 200 || !data.success)
      throw new BackendError(
        "PROCESSING_FAILED",
        "Kie did not return a usable response.",
        502,
        true,
      );
    return data.data;
  }

  async upload(file: File, signal: AbortSignal) {
    const ext = file.name.toLowerCase().split(".").at(-1);
    const body = new FormData();
    body.set("file", file, `${randomUUID()}.${ext}`);
    body.set("uploadPath", `dubbingnow/${this.workflow}`);
    const data = await this.request(
      "https://kieai.redpandaai.co/api/file-stream-upload",
      {
        method: "POST",
        body,
        signal: AbortSignal.any([signal, AbortSignal.timeout(120_000)]),
      },
      z.object({ downloadUrl: z.string() }),
    );
    const url = httpsUrl(data.downloadUrl);
    if (!url)
      throw new BackendError(
        "PROCESSING_FAILED",
        "Kie returned an invalid input file link.",
        502,
      );
    return url.href;
  }

  async submit(input: SeedAudioInput, signal: AbortSignal) {
    try {
      const task = await this.request(
        `${jobs}/createTask`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: seedAudioModels[this.workflow],
            input: { ...input, output_format: "wav" },
          }),
          signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]),
        },
        z.object({ taskId: z.string().regex(taskIdPattern) }),
      );
      return task.taskId;
    } catch (error) {
      if (error instanceof BackendError && error.status !== 502) throw error;
      throw new BackendError(
        "PROCESSING_FAILED",
        "Kie did not confirm whether the task started. Check the Kie task history before trying again.",
        502,
      );
    }
  }

  async status(taskId: string, signal: AbortSignal) {
    const task = await this.request(
      `${jobs}/recordInfo?${new URLSearchParams({ taskId })}`,
      { signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]) },
      taskReply,
    );
    if (task.taskId !== taskId || task.model !== seedAudioModels[this.workflow])
      throw new BackendError(
        "PROCESSING_FAILED",
        "Kie returned a different task.",
        502,
      );
    if (task.state === "fail")
      return {
        state: "failed",
        message:
          task.failMsg?.slice(0, 300) ||
          "Seed Audio could not complete this request.",
      } as const;
    if (task.state === "generating") return { state: "translating" } as const;
    if (task.state !== "success") return { state: "queued" } as const;

    let result: unknown;
    try {
      result = JSON.parse(task.resultJson || "null");
    } catch {
      result = null;
    }
    const audio = z
      .object({
        resultUrls: z
          .array(z.string())
          .min(1)
          .max(this.workflow === "separation" ? 6 : 1),
        resultObject: z
          .object({ layers_data: z.array(z.string()).optional() })
          .nullable()
          .optional(),
      })
      .safeParse(result);
    if (!audio.success)
      throw new BackendError(
        "PROCESSING_FAILED",
        "Seed Audio returned no playable audio.",
        502,
      );
    const tracks = audio.data.resultUrls.map((value, index) => {
      const url = httpsUrl(value);
      if (!url)
        throw new BackendError(
          "PROCESSING_FAILED",
          "Seed Audio returned an invalid audio link.",
          502,
        );
      return { url, kind: audio.data.resultObject?.layers_data?.[index] || "" };
    });
    return { state: "ready", tracks } as const;
  }

  async download(url: URL, signal: AbortSignal) {
    if (
      !/^(?:tempfile\.aiquickdraw\.com|tempfile\.redpandaai\.co|(?:[a-z0-9-]+\.)*kie\.ai)$/.test(
        url.hostname,
      )
    )
      throw new BackendError(
        "PROCESSING_FAILED",
        "Kie returned an unrecognized audio host.",
        502,
      );
    const audio = await this.fetcher(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(120_000)]),
    });
    if (!audio.ok || !audio.body)
      throw new BackendError(
        "PROCESSING_FAILED",
        "The generated audio could not be downloaded.",
        502,
        true,
      );
    return audio.body;
  }
}
