import test from "node:test";
import assert from "node:assert/strict";
import { dubRecording, speechText } from "../server/dubbing-pipeline";
import { planSpeechTiming } from "../server/speech-timing";
import {
  speechTempo,
  prepareSpeech,
  alignSegment,
  wavHeader,
} from "../server/media";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { ServerConfig } from "../server/config";

test("Spanish email narration separates the address from punctuation", () => {
  assert.equal(
    speechText("Escríbenos a info@artandfeminism.org,", "es"),
    "Escríbenos a info arroba artandfeminism punto org",
  );
  assert.equal(
    speechText("a@b.co.uk, gracias", "es-MX"),
    "a arroba b punto co punto uk, gracias",
  );
  assert.equal(speechText("@user, 3,14", "es"), "@user, 3,14");
  assert.equal(speechText("Email x@y.io,", "en"), "Email x@y.io,");
});
test("short narration receives bounded pitch-preserving stretch and keeps the exact slot", async () => {
  assert.equal(speechTempo(8.26, 11), 0.92);
  assert.equal(speechTempo(0.4, 2), 1);
  assert.equal(speechTempo(4.8, 5), 1);
  assert.equal(speechTempo(5.5, 5), 1.1);
  const dir = await mkdtemp(path.join(tmpdir(), "dubbing-pace-"));
  try {
    const pcm = Buffer.alloc(2 * 24000 * 2);
    for (let i = 0; i < pcm.length / 2; i++)
      pcm.writeInt16LE(
        Math.round(9000 * Math.sin((2 * Math.PI * 220 * i) / 24000)),
        i * 2,
      );
    const config = { ffmpeg: "ffmpeg", ffprobe: "ffprobe" } as ServerConfig;
    const clip = await prepareSpeech(
      config,
      Buffer.concat([wavHeader(pcm.length / 2), pcm]),
      dir,
      0,
      new AbortController().signal,
    );
    const file = await alignSegment(
      config,
      clip,
      3,
      new AbortController().signal,
    );
    const aligned = await readFile(file);
    assert.equal(aligned.length, 3 * 48000);
    assert.ok(
      aligned.subarray(2.05 * 48000, 2.12 * 48000).some((v) => v !== 0),
    );
    assert.ok(aligned.subarray(2.3 * 48000).every((v) => v === 0));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("a rushed sentence borrows nearby slack without moving the rest of the recording", () => {
  const slots = [
    { start: 0, end: 7.3, seconds: 8.1, speaker: 0 },
    { start: 7.3, end: 14.4, seconds: 5.6, speaker: 0 },
    { start: 14.4, end: 19.3, seconds: 6.7, speaker: 0 },
    { start: 19.3, end: 27.2, seconds: 8, speaker: 0 },
  ];
  const p = planSpeechTiming(slots);
  assert.equal(p[0].start, 0);
  assert.equal(p[1].start, p[0].end);
  assert.equal(p[1].end, 14);
  assert.equal(p[2].start, 14);
  assert.ok(p[2].tempo < 6.7 / 4.9);
  assert.equal(p[2].end, 19.3);
  assert.equal(p[3].end, 27.2);
  assert.equal(slots[1].end, 14.4);
});
test("timing never crosses a speaker change or a scene pause and shares slack only once", () => {
  const a = { start: 0, end: 4, speaker: 0, seconds: 5 };
  const b = { start: 4, end: 8, speaker: 0, seconds: 3.5 };
  const c = { start: 8, end: 12, speaker: 0, seconds: 5 };
  const p = planSpeechTiming([a, b, c]);
  assert.ok(Math.abs(p[1].end - p[1].start - 3.68) < 1e-8);
  assert.equal(p[0].end, p[1].start);
  assert.equal(p[1].end, p[2].start);
  assert.equal(planSpeechTiming([a, { ...b, speaker: 1 }])[0].end, 4);
  assert.equal(
    planSpeechTiming([a, { ...b, start: 4.4, seconds: 2 }])[0].end,
    4,
  );
  const gap = planSpeechTiming([a, { ...b, start: 4.1, seconds: 2 }]);
  assert.ok(Math.abs(gap[1].start - gap[0].end - 0.1) < 1e-8);
  const small = planSpeechTiming([
    { ...a, seconds: 2 },
    { ...b, seconds: 4.15 },
    { ...c, seconds: 2 },
  ]);
  assert.ok(Math.abs(small[1].end - small[1].start - 4.15) < 1e-8);
});

test("the worker places speech at the adjusted caption boundary and preserves the end of the audio", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "dub-borrow-"));
  const source = path.join(dir, "source.wav");
  const tone = (seconds: number) => {
    const n = Math.round(seconds * 24000);
    const samples = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++) {
      samples.writeInt16LE(
        Math.round(7000 * Math.sin((2 * Math.PI * 400 * i) / 24000)),
        i * 2,
      );
    }
    return Buffer.concat([wavHeader(n), samples]);
  };
  try {
    await writeFile(source, tone(8));
    const result = await dubRecording(
      { ffmpeg: "ffmpeg", ffprobe: "ffprobe", maxSegments: 10 } as ServerConfig,
      {
        transcribe: async () => ({
          language: "en",
          segments: [
            { speaker: 0, start: 0, end: 4, text: "short" },
            { speaker: 0, start: 4, end: 8, text: "long" },
          ],
        }),
        translate: async (segments) => segments,
        speak: async (text) => (text === "short" ? tone(2) : tone(5)),
      },
      {
        source,
        audioDuration: 8,
        duration: 8.25,
        offset: 0.25,
        sourceLanguage: "en",
        targetLanguage: "es",
        tier: "standard",
        mode: "preset",
        consentFiles: new Map(),
        dir,
      },
      new AbortController().signal,
    );
    const pcm = (await readFile(result.output)).subarray(44);
    assert.equal(pcm.length, 8.25 * 48000);
    assert.equal(result.timeline[0].end, 3.85);
    assert.equal(result.timeline[1].start, 3.85);
    assert.equal(result.report.speechTiming[1].originalStart, 4.25);
    const audible = (start: number, end: number) =>
      pcm
        .subarray(Math.round(start * 48000), Math.round(end * 48000))
        .some((v) => v !== 0);
    assert.ok(!audible(0, 0.24));
    assert.ok(!audible(3.6, 3.84));
    assert.ok(audible(3.86, 3.99));
    assert.ok(audible(8.12, 8.22));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
