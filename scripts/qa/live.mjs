import { parseArgs } from "node:util";
import { existsSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { wavHeader } from "../../server/media.ts";
import { defaults, quote } from "../../lib/billing/costs.ts";
const { values } = parseArgs({
  options: {
    execute: { type: "boolean" },
    budget: { type: "string" },
    profile: { type: "string", default: "smoke" },
  },
});
const smoke = ["googleSpeech", "fishSpeech", "lite"];
const dubbing = [...smoke, "preset", "clone"];
const profiles = new Map([
  ["smoke", smoke],
  ["dubbing", dubbing],
  ["standard", [...dubbing, "translation", "separation"]],
  ["full", [...dubbing, "hd", "translation", "separation", "voiceover"]],
]);
const ids = profiles.get(values.profile);
if (!ids) throw Error("Choose smoke, dubbing, standard or full");
const out = process.env.QA_DIR;
if (!out || !existsSync(out)) throw Error("Run with npm run qa:live");
const missing = [];
for (const key of [
  "GEMINI_API_KEY",
  "FISH_API_KEY",
  ...(ids.includes("translation") ? ["KIE_API_KEY"] : []),
])
  if (!process.env[key]?.trim()) missing.push(key);
const clone =
  process.env.QA_CLONE_MEDIA ||
  process.env.QA_CLONE_WAV ||
  ".runtime/dubbing-video-samples-2026-12-06/02-smoothie-blender-ad-en.mp4";
let cloneAudio;
function extractAudio(path) {
  const pcm = execFileSync(
    process.env.FFMPEG_PATH || "ffmpeg",
    [
      "-v",
      "error",
      "-nostdin",
      "-i",
      path,
      "-map",
      "0:a:0",
      "-t",
      "30",
      "-ac",
      "1",
      "-ar",
      "24000",
      "-f",
      "s16le",
      "pipe:1",
    ],
    { maxBuffer: 2_000_000, timeout: 30000, stdio: ["ignore", "pipe", "pipe"] },
  );
  if (pcm.length < 480000) throw Error("Too short");
  let active = 0;
  for (let i = 0; i < pcm.length; i += 2)
    if (Math.abs(pcm.readInt16LE(i)) > 100) active++;
  if (active < 2400) throw Error("Silent track");
  return Buffer.concat([wavHeader(pcm.length / 2), pcm]);
}
const assets = {
  lite: "public/demo/english.wav",
  hd: "public/demo/english.wav",
  preset: "public/demo/english.wav",
  clone,
  translation: "public/demo/english.mp4",
  voiceover: "public/demo/english.mp4",
  separation: "public/demo/separation-mix.wav",
};
const probe = (path) =>
  Number(
    execFileSync(
      process.env.FFPROBE_PATH || "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "csv=p=0",
        path,
      ],
      { encoding: "utf8" },
    ),
  );
execFileSync(process.env.FFMPEG_PATH || "ffmpeg", ["-version"]);
const tasks = ids.map((id) => {
  let seconds = 8;
  if (id === "clone") {
    try {
      cloneAudio = extractAudio(clone);
      seconds = (cloneAudio.length - 44) / 48000;
    } catch {
      missing.push(
        "QA_CLONE_MEDIA (need readable media with at least 10 seconds of non-silent audio)",
      );
      seconds = 30;
    }
  } else if (assets[id]) seconds = probe(assets[id]);
  if (!(seconds > 0 && seconds <= 30) || (id === "clone" && seconds < 10))
    throw Error("Invalid fixture duration for " + id);
  const x = { ...defaults, seconds, tracks: 6 };
  // Use regular Google rates and an allowance for variable tokens and retries.
  for (const k of ["inputRate", "outputRate", "liteRate", "hdRate", "ttsRate"])
    x[k] *= 2;
  const usd = quote(id, x).api;
  return {
    id,
    seconds,
    usd,
    allowance: Math.ceil(Math.max(0.05, usd * 3) * 100) / 100,
    status: "pending",
  };
});
const required =
  tasks.reduce((s, t) => s + Math.round(t.allowance * 100), 0) / 100;
const report = {
  mode: values.execute ? "requested" : "plan",
  profile: values.profile,
  required,
  budget: values.budget,
  missing,
  tasks,
};
function save() {
  writeFileSync(out + "/live.json", JSON.stringify(report, null, 2));
}
save();
console.table(tasks);
console.log(
  "Estimated allowance USD",
  required,
  "Missing:",
  missing.join(", ") || "none",
);
if (!values.execute) {
  console.log("PLAN ONLY. No requests sent.");
  process.exit(0);
}
if (
  !/^\d+(\.\d{1,2})?$/.test(values.budget || "") ||
  !Number.isFinite(Number(values.budget)) ||
  Number(values.budget) < required ||
  missing.length
) {
  report.mode = "blocked";
  save();
  console.error(
    "Blocked before provider calls. Check --budget and configuration.",
  );
  process.exit(1);
}
const data = out + "/scratch";
Object.assign(process.env, {
  NODE_ENV: "development",
  PERSISTENCE_DRIVER: "local",
  JOB_EXECUTION: "worker",
  BACKEND_LOCAL: "true",
  BACKEND_DATA_DIR: data,
  BACKEND_PUBLIC_URL: "http://127.0.0.1:3217",
  FISH_VOICE_MODE: "inline",
  FISH_ALLOW_VOICE_CREATION: "false",
  CLONE_PROVIDER: "fish",
});
mkdirSync(data, { mode: 0o700 });
const { createHarness } = await import("./providers.mjs");
const harness = createHarness(out);
report.mode = "executing";
try {
  for (const task of tasks) {
    task.status = "started";
    save();
    try {
      await harness.run(
        task,
        task.id === "clone" ? cloneAudio : assets[task.id],
      );
      task.status = "passed";
    } catch (error) {
      task.status = "failed";
      task.error = error.name;
      console.error(task.id, "failed", error.name, error.code || "");
      process.exitCode = 1;
      break;
    } finally {
      save();
    }
  }
  report.mode = process.exitCode ? "failed" : "completed";
  save();
} finally {
  harness.close();
  rmSync(data, { recursive: true, force: true });
}
