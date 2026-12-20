import { defineConfig, devices } from "@playwright/test";
const dir = process.env.QA_DIR || ".runtime/qa/manual";
export default defineConfig({
  testDir: "tests/browser",
  workers: 3,
  fullyParallel: true,
  timeout: 45000,
  expect: { timeout: 10000 },
  forbidOnly: true,
  outputDir: dir + "/artifacts",
  reporter: [
    ["list"],
    ["html", { outputFolder: dir + "/html", open: "never" }],
    ["json", { outputFile: dir + "/browser.json" }],
  ],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:3217",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    serviceWorkers: "block",
  },
  webServer: {
    command: "node scripts/qa/server.mjs",
    url: "http://127.0.0.1:3217",
    reuseExistingServer: false,
    timeout: 90000,
  },
});
