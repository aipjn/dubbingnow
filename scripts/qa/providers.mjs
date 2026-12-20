import { Backend } from "../../server/backend.ts";
import { Store } from "../../server/store.ts";
import { Processor } from "../../server/processor.ts";
import { loadConfig } from "../../server/config.ts";
import { createSeedAudioRoute } from "../../server/seed-audio-route.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

export function createHarness(out) {
  const config = loadConfig();
  assert.equal(config.persistence, "local");
  assert.equal(config.fishVoiceMode, "inline");
  assert.equal(config.cloneProvider, "fish");
  const catalog = JSON.parse(
    readFileSync("public/demo/fish-voices.json", "utf8"),
  );
  const fish = (lang) => catalog.find((v) => v.languages.includes(lang)).id;
  const store = new Store(config);
  const backend = new Backend(config, store, {
    verifyIdentity: async () => ({
      issuer: "https://qa.invalid/",
      subject: "qa",
      email: "qa@example.invalid",
      name: "QA",
    }),
  });
  async function check(res) {
    if (!res.ok) throw Error("HTTP " + res.status);
    return res;
  }
  async function api(path, body, method = body ? "POST" : "GET") {
    const url = new URL(path, config.origin + "/v1/");
    const headers = {
      Authorization: "Bearer local-qa",
      "Content-Type": method === "PUT" ? "audio/wav" : "application/json",
      "Idempotency-Key": randomUUID(),
    };
    return check(
      await backend.handle(
        new Request(url, {
          method,
          headers,
          body: method === "PUT" ? body : JSON.stringify(body),
        }),
        url.pathname.slice(4).split("/"),
      ),
    );
  }
  async function save(res, name, expected) {
    const file = out + "/" + name + ".wav";
    const bytes = Buffer.from(await res.arrayBuffer());
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    writeFileSync(file, bytes, { mode: 0o600 });
    const pcm = execFileSync(
      config.ffmpeg,
      [
        "-v",
        "error",
        "-i",
        file,
        "-ac",
        "1",
        "-ar",
        "16000",
        "-f",
        "s16le",
        "-",
      ],
      { maxBuffer: 5_000_000 },
    );
    const length = pcm.length / 32000;
    assert.ok(length > 0.2);
    if (expected) assert.ok(Math.abs(length - expected) < 0.75);
    let voiced = 0;
    for (let i = 0; i < pcm.length; i += 2)
      if (Math.abs(pcm.readInt16LE(i)) > 100) voiced++;
    return { name, length, voiced };
  }
  async function seed(task, path) {
    const { id, seconds } = task,
      route = createSeedAudioRoute(id);
    const form = new FormData(),
      audio = id === "separation",
      field = audio ? "audio" : "video";
    form.set(
      field,
      new File([readFileSync(path)], audio ? "english.wav" : "english.mp4", {
        type: audio ? "audio/wav" : "video/mp4",
      }),
    );
    if (id === "translation") form.set("targetLanguage", "es-ES");
    if (id === "voiceover") form.set("script", "Welcome to the audio test.");
    const req = new Request(config.origin, {
      method: "POST",
      body: form,
      headers: { origin: config.origin, host: new URL(config.origin).host },
    });
    req.headers.set(
      "content-length",
      String((await req.clone().arrayBuffer()).byteLength),
    );
    const { ticket } = await (await check(await route.POST(req))).json();
    const url = config.origin + "/?job=" + encodeURIComponent(ticket);
    for (let n = 0; n < 100; n++) {
      const status = await (
        await check(await route.GET(new Request(url)))
      ).json();
      if (status.state === "failed") throw Error("Seed processing failed");
      if (status.state === "ready") {
        assert.ok(status.tracks.length >= (audio ? 2 : 1));
        task.outputs = [];
        for (let i = 0; i < status.tracks.length; i++) {
          const res = await check(
            await route.GET(new Request(url + "&audio=1&track=" + i)),
          );
          task.outputs.push(await save(res, id + "-" + i, seconds));
        }
        assert.ok(task.outputs.some((o) => o.voiced > 160));
        return;
      }
      await delay(4000);
    }
    throw Error("Seed status timeout");
  }
  async function run(task, source) {
    const { id, seconds } = task;
    if (["translation", "voiceover", "separation"].includes(id))
      return seed(task, source);
    let res;
    if (id.endsWith("Speech")) {
      res = await api("speech", {
        language: "en",
        voice: id === "fishSpeech" ? fish("en") : "Kore",
        text: "Welcome to the voice library. This is a short speech test.",
      });
    } else {
      const bytes = id === "clone" ? source : readFileSync(source);
      assert.ok(Buffer.isBuffer(bytes));
      const ticket = await (
        await api("uploads", {
          filename: "english.wav",
          sizeBytes: bytes.length,
          contentType: "audio/wav",
          sha256: createHash("sha256").update(bytes).digest("hex"),
        })
      ).json();
      await api(ticket.url, bytes, "PUT");
      await api("uploads/" + ticket.id + "/complete", {});
      const input = {
        uploadId: ticket.id,
        sourceLanguage: "en",
        targetLanguage: "es",
        voiceTier: id === "hd" ? "high_fidelity" : "standard",
        voiceMode: id === "clone" ? "clone" : "preset",
        presetVoice:
          id === "clone" ? undefined : id === "preset" ? fish("es") : "Kore",
      };
      const quote = await (await api("jobs/quote", input)).json();
      const job = await (
        await api("jobs", { ...input, quoteId: quote.id })
      ).json();
      assert.ok(await new Processor(store, backend.storage).runOnce(job.id));
      const result = await (await api("jobs/" + job.id)).json();
      assert.equal(result.status, "completed");
      assert.ok(result.result.segments.length);
      res = await api(result.result.download.url);
    }
    task.outputs = [
      await save(res, id, id.endsWith("Speech") ? undefined : seconds),
    ];
    assert.ok(task.outputs[0].voiced > 160);
  }
  return { run, close: () => store.close() };
}
