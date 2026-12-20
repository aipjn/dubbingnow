import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const root = process.cwd();
mkdirSync(".runtime/qa", { recursive: true });
const site = process.env.QA_SITE || mkdtempSync(resolve(".runtime/qa/site-"));
for (const path of [
  "app",
  "components",
  "lib",
  "public",
  "server",
  "workers",
  "package.json",
  "tsconfig.json",
  "postcss.config.mjs",
  "next.config.ts",
]) {
  cpSync(path, join(site, path), { recursive: true });
}
// Allow Turbopack to resolve the installed dependencies from the parent project.
writeFileSync(
  join(site, "next.config.ts"),
  "\nconfig.turbopack = { ...config.turbopack, root: " +
    JSON.stringify(root) +
    " };\n",
  { flag: "a" },
);
const env = Object.fromEntries(
  ["HOME", "PATH", "TMPDIR", "LANG", "USER", "SHELL", "SystemRoot"].map((k) => [
    k,
    process.env[k],
  ]),
);
const child = spawn(
  process.execPath,
  [
    createRequire(import.meta.url).resolve("next/dist/bin/next"),
    ...(process.argv[2] === "build"
      ? ["build"]
      : ["dev", "-H", "127.0.0.1", "-p", "3217"]),
  ],
  {
    cwd: site,
    stdio: "inherit",
    env: {
      ...env,
      NEXT_TELEMETRY_DISABLED: "1",
      BACKEND_LOCAL: "true",
      PERSISTENCE_DRIVER: "local",
      BACKEND_DATA_DIR: join(site, ".data"),
      NEXT_PUBLIC_API_BASE_URL: "",
      NEXT_PUBLIC_WORKBENCH_MODE: "",
    },
  },
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => {
  if (!process.env.QA_SITE) rmSync(site, { recursive: true, force: true });
  process.exitCode = code ?? 1;
});
