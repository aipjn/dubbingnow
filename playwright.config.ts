import { defineConfig, devices } from "@playwright/test";
const production = process.env.PLAYWRIGHT_PRODUCTION === "true";
export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  timeout: 30_000,
  use: { baseURL: "http://127.0.0.1:3000", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: production ? "npm start" : "npm run dev",
    url: "http://127.0.0.1:3000",
    // Never drive an already running live workbench with the demo test suite.
    reuseExistingServer:
      !production && process.env.PLAYWRIGHT_REUSE_DEMO === "1",
    env: production
      ? {}
      : {
          NEXT_PUBLIC_API_BASE_URL: "",
          NEXT_PUBLIC_WORKBENCH_MODE: "",
          KIE_API_KEY: "",
        },
    timeout: 60_000,
  },
});
