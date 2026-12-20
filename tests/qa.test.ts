import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function run(args: string[], badAudio = false, media?: string) {
  const out = mkdtempSync(join(tmpdir(), "qa-check-"));
  try {
    const video = join(out, "test.mp4");
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-stream_loop",
      "1",
      "-i",
      "public/demo/english.mp4",
      "-c",
      "copy",
      video,
    ]);
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        "tsx",
        "--import",
        "./tests/helpers/qa-providers.mjs",
        "scripts/qa/live.mjs",
        ...args,
      ],
      {
        encoding: "utf8",
        timeout: 30000,
        env: {
          NODE_ENV: "test",
          PATH: process.env.PATH,
          HOME: process.env.HOME,
          QA_DIR: out,
          QA_CLONE_MEDIA: media || video,
          QA_BAD_AUDIO: badAudio ? "1" : "",
          GEMINI_API_KEY: "stub",
          FISH_API_KEY: "stub",
          KIE_API_KEY: "stub",
        },
      },
    );
    return {
      status: result.status,
      stderr: result.stderr,
      called: existsSync(out + "/calls"),
      report: JSON.parse(readFileSync(out + "/live.json", "utf8")),
    };
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}
test("QA plans and insufficient budgets never reach any provider", () => {
  for (const args of [[], ["--execute"], ["--execute", "--budget=0.01"]]) {
    const r = run(args);
    assert.equal(r.called, false);
    assert.equal(r.report.mode, args.length ? "blocked" : "plan");
    assert.equal(r.status, args.length ? 1 : 0);
  }
});
test("QA rejects invalid audio and stops before further spend", () => {
  const r = run(["--execute", "--budget=1"], true);
  assert.equal(r.status, 1);
  assert.equal(r.report.tasks[0].status, "failed");
  assert.equal(r.report.tasks[1].status, "pending");
});
test("QA full profile exercises isolated upload, billing, providers, worker and audio checks with fetch replaced", () => {
  const r = run(["--profile=full", "--execute", "--budget=2"]);
  assert.equal(r.status, 0, r.stderr + JSON.stringify(r.report));
  assert.equal(r.report.tasks.length, 9);
  for (const task of r.report.tasks) assert.equal(task.status, "passed");
});

test("QA stops before paid requests when the clone video has no audio or is too short", () => {
  for (const path of [
    "public/demo/english-silent.mp4",
    "public/demo/english.mp4",
  ]) {
    const result = run(
      ["--profile=dubbing", "--execute", "--budget=2"],
      false,
      path,
    );
    assert.equal(result.called, false);
    assert.equal(result.report.mode, "blocked");
    assert.match(result.report.missing.join(), /QA_CLONE_MEDIA/);
  }
});
