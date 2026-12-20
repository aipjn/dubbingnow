import assert from "node:assert/strict";
import { test } from "node:test";
import { SeedAudio, seedAudioModels } from "../server/providers/seed-audio";

test("Seed Audio video dubbing uploads, creates a task, and downloads a WAV result", async () => {
  const urls: string[] = [];
  const model = "bytedance/seed-audio-1-5-video-dubbing";
  const videoUrl = "https://tempfile.redpandaai.co/example.mp4";
  const audioUrl = "https://tempfile.aiquickdraw.com/example.wav";
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(input.toString());
    urls.push(url.pathname);
    const authorization = new Headers(init?.headers).get("authorization");
    if (url.href === audioUrl) {
      assert.equal(authorization, null);
      return new Response("sample audio");
    }
    assert.equal(authorization, "Bearer test-key");
    if (url.pathname === "/api/file-stream-upload") {
      const form = init?.body;
      assert(form instanceof FormData);
      const file = form.get("file");
      assert(file instanceof File);
      assert.match(file.name, /^[\da-f-]+\.mp4$/);
      assert.equal(await file.text(), "test video");
      return Response.json({ code: 200, data: { downloadUrl: videoUrl } });
    }
    if (url.pathname.endsWith("/createTask")) {
      assert.deepEqual(JSON.parse(String(init?.body)), {
        model,
        input: {
          video_url: videoUrl,
          target_language: "es-ES",
          output_format: "wav",
        },
      });
      return Response.json({ code: 200, data: { taskId: "task-123" } });
    }
    assert.equal(url.searchParams.get("taskId"), "task-123");
    return Response.json({
      code: 200,
      data: {
        model,
        taskId: "task-123",
        state: "success",
        resultJson: JSON.stringify({ resultUrls: [audioUrl] }),
      },
    });
  };
  const provider = new SeedAudio("test-key", "translation", fakeFetch);
  const { signal } = new AbortController();
  const uploaded = await provider.upload(
    new File(["test video"], "original.mp4"),
    signal,
  );
  const task = await provider.submit(
    { video_url: uploaded, target_language: "es-ES" },
    signal,
  );
  const status = await provider.status(task, signal);
  assert.equal(status.state, "ready");
  if (status.state !== "ready") throw Error("Expected a completed task");
  assert.equal(
    await new Response(
      await provider.download(status.tracks[0].url, signal),
    ).text(),
    "sample audio",
  );
  assert.deepEqual(urls, [
    "/api/file-stream-upload",
    "/api/v1/jobs/createTask",
    "/api/v1/jobs/recordInfo",
    "/example.wav",
  ]);
});

test("Seed Audio reports provider failure and never retries an ambiguous submission", async () => {
  let submissions = 0;
  const fakeFetch: typeof fetch = async (input) => {
    if (input.toString().includes("createTask")) {
      submissions++;
      throw new Error("connection dropped");
    }
    return Response.json({
      code: 200,
      data: {
        model: seedAudioModels.translation,
        taskId: "task-123",
        state: "fail",
        failMsg: "No clear speech was found.",
      },
    });
  };
  const provider = new SeedAudio("test-key", "translation", fakeFetch);
  const { signal } = new AbortController();
  await assert.rejects(
    provider.submit(
      { video_url: "https://example.com/input.mp4", target_language: "es-ES" },
      signal,
    ),
    /Check the Kie task history/,
  );
  assert.equal(submissions, 1);
  assert.deepEqual(await provider.status("task-123", signal), {
    state: "failed",
    message: "No clear speech was found.",
  });
});

test("Seed Audio separation keeps the provider's layer order and voiceover sends its script", async () => {
  const audioUrl = "https://tempfile.redpandaai.co/sample.wav";
  const videoUrl = "https://tempfile.redpandaai.co/sample.mp4";
  const prompt = 'A narrator says: "Welcome back."';
  const outputs = [1, 2, 3].map(
    (index) => `https://tempfile.aiquickdraw.com/${index}.wav`,
  );
  for (const workflow of ["separation", "voiceover"] as const) {
    const separation = workflow === "separation";
    const model = separation
      ? "bytedance/seed-audio-1-5-audio-separation"
      : "bytedance/seed-audio-1-5-video-to-audio";
    const input = separation
      ? { audio_url: audioUrl }
      : { video_url: videoUrl, prompt };
    const fakeFetch: typeof fetch = async (url, init) => {
      if (url.toString().endsWith("createTask")) {
        assert.deepEqual(JSON.parse(String(init?.body)), {
          model,
          input: { ...input, output_format: "wav" },
        });
        return Response.json({ code: 200, data: { taskId: "task-123" } });
      }
      const result = separation
        ? {
            resultUrls: outputs,
            resultObject: { layers_data: ["sfx", "speaker", "bgm"] },
          }
        : { resultUrls: outputs.slice(0, 1) };
      return Response.json({
        code: 200,
        data: {
          model,
          taskId: "task-123",
          state: "success",
          resultJson: JSON.stringify(result),
        },
      });
    };
    const provider = new SeedAudio("test-key", workflow, fakeFetch);
    const { signal } = new AbortController();
    const task = await provider.submit(input, signal);
    const result = await provider.status(task, signal);
    if (result.state !== "ready") throw Error("Expected a completed task");
    assert.deepEqual(
      result.tracks.map(({ kind }) => kind),
      separation ? ["sfx", "speaker", "bgm"] : [""],
    );
    assert.deepEqual(
      result.tracks.map(({ url }) => url.href),
      separation ? outputs : outputs.slice(0, 1),
    );
  }
});

test("local Seed Audio accepts normalized loopback requests only for the exact browser origin", async () => {
  const { sameLocalOrigin } = await import("../server/seed-audio-route");
  const url = new URL("http://localhost:3000/api/audio-separation");
  const check = (host: string, origin: string) =>
    sameLocalOrigin(url, new Headers({ host, origin }));
  for (const host of ["localhost:3000", "127.0.0.1:3000", "[::1]:3000"])
    assert.ok(check(host, "http://" + host));
  assert.ok(!check("localhost:3000", "http://127.0.0.1:3000"));
  assert.ok(!check("localhost:3000", "https://localhost:3000"));
  assert.ok(!check("localhost:3000", "http://localhost:4000"));
  assert.ok(!check("localhost:4000", "http://localhost:4000"));
  assert.ok(!check("example.org:3000", "http://example.org:3000"));
  assert.ok(!sameLocalOrigin(url, new Headers()));
});
