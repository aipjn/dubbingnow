import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
  rmSync,
} from "node:fs";
import { resolve } from "node:path";
const [mode, ...flags] = process.argv.slice(2);
const release = mode === "release";
const live = release || mode === "live";
if (
  !["all", "visual", "errors", "live", "release"].includes(mode) ||
  (!live && flags.length)
)
  throw Error("Unexpected QA arguments");
const started = new Date().toISOString();
const dir = resolve(".runtime/qa", started.replaceAll(":", "-") + "-" + mode);
mkdirSync(dir, { recursive: true, mode: 0o700 });
const env = {
  ...process.env,
  QA_DIR: dir,
  NEXT_PUBLIC_API_BASE_URL: "",
  NEXT_PUBLIC_WORKBENCH_MODE: "",
  GEMINI_API_KEY: "",
  FISH_API_KEY: "",
  KIE_API_KEY: "",
  PERSISTENCE_DRIVER: "local",
  BACKEND_LOCAL: "true",
  BACKEND_DATA_DIR: dir + "/data",
};
const phases = [];
const lines = [];
function run(name, args, options = {}) {
  console.log(name + " …");
  const result = spawnSync(process.execPath, args, {
    env,
    encoding: "utf8",
    timeout: 1200000,
    maxBuffer: 20_000_000,
    ...options,
  });
  const output = [result.stdout, result.stderr, result.error?.message]
    .filter(Boolean)
    .join("\n");
  writeFileSync(dir + "/" + name + ".log", output);
  const ok =
    result.status === 0 &&
    (name !== "unit" ||
      (/# pass [1-9]/.test(output) && /# skipped 0/.test(output)));
  const detail =
    name === "unit"
      ? output.match(/# (?:pass|fail|skipped) \d+/g)?.join(" ")
      : "";
  phases.push({ name, ok, detail });
  console.log(
    name,
    !ok
      ? "FAIL"
      : name === "live" && !flags.includes("--execute")
        ? "PLAN ONLY"
        : "PASS",
    detail || "",
  );
  if (!ok || name === "live") console.log(output.slice(-1400));
  return output;
}
console.log(dir);
if (mode === "all" || release) {
  run("typecheck", [
    "node_modules/typescript/bin/tsc",
    "--noEmit",
    "--incremental",
    "false",
  ]);
  const files = (await import("node:fs"))
    .readdirSync("tests")
    .filter((f) => f.endsWith(".test.ts"))
    .map((f) => "tests/" + f);
  run("unit", ["--import", "tsx", "--test", ...files]);
}
if (mode !== "live") {
  const site = mkdtempSync(resolve(".runtime/qa/site-"));
  env.QA_SITE = site;
  try {
    const filter =
      mode === "visual"
        ? [
            "-g",
            "SEO|layout|opens a local result|simulated clone failure|speech sample failure|switching tools",
          ]
        : mode === "errors"
          ? [
              "-g",
              "recovery|reject|error|fail|cancel|stops before|silent|trial|blocked|pricing rejects|retry",
            ]
          : [];
    run("browser", [
      "node_modules/@playwright/test/cli.js",
      "test",
      "-c",
      "playwright.qa.config.ts",
      ...filter,
    ]);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
  if (existsSync(dir + "/browser.json")) {
    const data = JSON.parse(readFileSync(dir + "/browser.json", "utf8"));
    const { expected, unexpected, skipped, flaky } = data.stats;
    const phase = phases.at(-1);
    phase.detail =
      expected +
      " passed, " +
      unexpected +
      " failed, " +
      skipped +
      " skipped, " +
      flaky +
      " flaky";
    phase.ok &&= skipped === 0 && flaky === 0 && expected > 0;
    function collect(s) {
      for (const spec of s.specs)
        for (const t of spec.tests)
          lines.push([
            spec.file,
            spec.title,
            t.status === "expected" ? "PASS" : t.status,
          ]);
      for (const child of s.suites || []) collect(child);
    }
    data.suites.forEach(collect);
    console.log(phase.detail);
  } else phases.at(-1).ok = false;
}
if (release && phases.every((p) => p.ok)) {
  delete env.QA_SITE;
  run("build", ["scripts/qa/server.mjs", "build"]);
}
if (live && phases.every((p) => p.ok)) {
  if (
    release &&
    !flags.some((f) => f === "--profile" || f.startsWith("--profile="))
  )
    flags.push("--profile=full");
  run(
    "live",
    [
      "--env-file-if-exists=.env.local",
      "--import",
      "tsx",
      "scripts/qa/live.mjs",
      ...flags,
    ],
    { env: { ...process.env, QA_DIR: dir } },
  );
  if (!flags.includes("--execute")) {
    phases.at(-1).detail = "仅生成预算，未执行供应商调用";
    if (release) phases.at(-1).ok = false;
  }
}
const livePlan = existsSync(dir + "/live.json")
  ? JSON.parse(readFileSync(dir + "/live.json", "utf8"))
  : null;
const result = { started, mode, phases, checks: lines, livePlan };
writeFileSync(dir + "/summary.json", JSON.stringify(result, null, 2));
const report = [
  "# DubbingNow 验收 · " + mode,
  started,
  "",
  ...phases.map(
    (p) =>
      "- " +
      p.name +
      "　" +
      (p.name === "live" && livePlan?.mode === "plan"
        ? "未实测"
        : p.ok
          ? "通过"
          : "未通过") +
      "　" +
      (p.detail || ""),
  ),
  "",
  "浏览器测试使用隔离的开发环境。真实供应商只看 live.json 中标注通过的项目。真实登录、支付、云部署、音色相似度和翻译质量须单独验收。",
  "",
  ...(livePlan
    ? [
        "供应商档位 " +
          livePlan.profile +
          " · " +
          livePlan.mode +
          " · 预留 $" +
          livePlan.required,
        ...livePlan.missing.map((k) => "- 缺少 " + k),
        ...livePlan.tasks.map((t) => "- " + t.id + "　" + t.status),
        "",
      ]
    : []),
  ...(lines.length
    ? [
        "[浏览器报告与截图](html/index.html)",
        "",
        "| 测试文件 | 场景 | 结果 |",
        "|---|---|---|",
      ]
    : []),
  ...lines.map((row) => "| " + row.join(" | ") + " |"),
].join("\n");
writeFileSync(dir + "/report.md", report);
console.log("Report:", dir + "/report.md");
if (phases.some((p) => !p.ok)) process.exitCode = 1;
