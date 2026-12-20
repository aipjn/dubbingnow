import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { loadEnvFile } from "node:process";

const mode = process.argv[2];
if (!["flow", "live"].includes(mode)) throw Error("Expected flow or live");
try {
  loadEnvFile(".env.local");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const live = mode === "live";
const env = {
  ...process.env,
  NEXT_PUBLIC_WORKBENCH_MODE: mode,
  NEXT_PUBLIC_API_BASE_URL: live ? "/" : "",
  PERSISTENCE_DRIVER: "local",
  JOB_EXECUTION: "worker",
  BACKEND_PUBLIC_URL: "http://127.0.0.1:3000",
  BACKEND_DATA_DIR:
    process.env.DUBBING_DEV_DIR ||
    join(
      homedir(),
      process.platform === "darwin"
        ? "Library/Application Support"
        : ".local/share",
      "DubbingNow/dev",
    ),
};
if (!live) env.KIE_API_KEY = "";
const children = new Set();
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill("SIGTERM");
}
function launch(args) {
  const child = spawn(process.execPath, args, { env, stdio: "inherit" });
  children.add(child);
  child.on("exit", (code) => {
    children.delete(child);
    stop(code ?? 1);
  });
  child.on("error", (error) => {
    console.error(error.message);
    stop(1);
  });
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
console.log(
  live
    ? "Live APIs · Jobs can consume provider credits"
    : "Flow preview · No worker or live APIs",
);
launch([
  "scripts/next-cli.mjs",
  "dev",
  "--hostname",
  "127.0.0.1",
  "--port",
  "3000",
]);
if (live) launch(["--import", "tsx", "server/worker.ts"]);
