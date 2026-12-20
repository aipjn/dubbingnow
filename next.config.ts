import type { NextConfig } from "next";
import { makeBuildId } from "./server/build-config";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Flow and live compile different public flags. Avoid stale client chunks on mode changes.
  experimental: {
    turbopackFileSystemCacheForDev: !process.env.NEXT_PUBLIC_WORKBENCH_MODE,
  },
  outputFileTracingIncludes: {
    "/v1/*": ["./vendor/media/bin/*"],
    "/api/*": ["./vendor/media/bin/*"],
  },
  turbopack: { root: process.cwd() },
  generateBuildId: async () => makeBuildId(process.env),
  async redirects() {
    return [
      {
        source: "/audio-separation",
        destination: "/split-stems",
        statusCode: 301,
      },
      {
        source: "/video-translation",
        destination: "/translate-video",
        statusCode: 301,
      },
    ];
  },
  async headers() {
    const isStaging =
      process.env.APP_ENV === "staging" ||
      /staging\./i.test(process.env.NEXT_PUBLIC_SITE_URL || "");
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ...(isStaging
        ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
        : []),
    ];
    return [
      {
        source: "/(.*)",
        headers,
      },
    ];
  },
};
export default config;
