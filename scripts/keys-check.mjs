import { existsSync, readFileSync, statSync } from "node:fs";
import { parseEnv } from "node:util";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../.env.local", import.meta.url));
const local = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
console.log("DubbingNow 本地密钥位置", file);
console.log("只检查配置来源，不联网，不验证账户或余额。");
if (
  existsSync(file) &&
  process.platform !== "win32" &&
  statSync(file).mode & 0o077
) {
  console.warn("建议将 .env.local 文件权限设置为 600。");
}
const groups = {
  语音与视频: ["GEMINI_API_KEY", "FISH_API_KEY", "KIE_API_KEY"],
  登录与人机验证: [
    "NEXT_PUBLIC_AUTH0_DOMAIN",
    "NEXT_PUBLIC_AUTH0_CLIENT_ID",
    "NEXT_PUBLIC_AUTH0_AUDIENCE",
    "AUTH0_ISSUER",
    "AUTH0_AUDIENCE",
    "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
    "TURNSTILE_SECRET_KEY",
  ],
  对象存储与数据库: [
    "STORAGE_SIGNING_SECRET",
    "CLOUDFLARE_ACCOUNT_ID",
    "CLOUDFLARE_D1_DATABASE_ID",
    "CLOUDFLARE_D1_API_TOKEN",
    "CLOUDFLARE_R2_BUCKET",
    "CLOUDFLARE_R2_ACCESS_KEY_ID",
    "CLOUDFLARE_R2_SECRET_ACCESS_KEY",
  ],
  "部署专用（本地可选）": ["CRON_SECRET"],
};
for (const [title, keys] of Object.entries(groups)) {
  console.log("\n" + title);
  for (const key of keys) {
    const overridden = Object.hasOwn(process.env, key);
    const configured = Boolean((process.env[key] ?? local[key])?.trim());
    const source = overridden ? "进程环境优先" : ".env.local";
    console.log(
      "  " + key + "  " + (configured ? "已配置" : "未配置") + "  " + source,
    );
  }
}
