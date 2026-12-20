import { test, expect, type Page } from "@playwright/test";
import { defaultBillingPolicy } from "../../lib/billing/policy";

// Only allow static assets and page navigation. Mock endpoints must be registered
// after this guard, so no unexpected provider or local job request can escape.
async function isolate(page: Page) {
  const requests: string[] = [];
  await page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      !["http://127.0.0.1:3000", "http://127.0.0.1:3217"].includes(
        url.origin,
      ) ||
      /^\/(v1|api)\//.test(url.pathname) ||
      request.method() !== "GET"
    ) {
      requests.push(request.method() + " " + url.pathname);
      return route.abort();
    }
    return route.continue();
  });
  return requests;
}
test("a simulated clone failure stays in the same workspace and preserves the choice", async ({
  page,
}) => {
  const requests = await isolate(page);
  await page.goto("/?fixture=1");
  await page.getByLabel("Voice", { exact: true }).selectOption("clone");
  await page.getByLabel("Simulate voice reference failure").check();
  const submit = page.getByRole("button", { name: "Dub Video", exact: true });
  await submit.click();
  const studio = page.getByRole("region", { name: "Dubbing workspace" });
  await expect(studio.getByRole("progressbar")).toBeVisible();
  const node = await studio.elementHandle();
  await test
    .info()
    .attach("progress", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  await expect(studio.getByRole("alert")).toContainText(
    "Voice reference check",
  );
  await expect(studio.getByRole("alert")).toContainText("0.00–6.38s");
  await expect(studio.getByRole("alert")).toContainText("No credits were used");
  await test
    .info()
    .attach("clone-error", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  expect(await node?.evaluate((e) => e.isConnected)).toBe(true);
  await expect(page).toHaveURL(/\?fixture=1$/);
  await studio.getByText("Review recording and settings").click();
  await expect(page.getByLabel("Voice", { exact: true })).toHaveValue("clone");
  await page.getByLabel("Simulate voice reference failure").uncheck();
  await submit.click();
  await expect(studio.getByText("Fixed test result")).toBeVisible();
  await test
    .info()
    .attach("video-result", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  expect(requests).toEqual([]);
});
for (const [path, action, result] of [
  ["/audio-dubbing", "Dub Audio", "Fixed test result"],
  ["/translate-video", "Translate video", "Translation preview"],
  [
    "/remove-music-from-video",
    "Remove music",
    "Video without background music",
  ],
  ["/split-stems", "Separate audio", "Separated audio tracks"],
])
  test(
    path + " opens a local result without business requests",
    async ({ page }) => {
      const requests = await isolate(page);
      await page.goto(path + "?fixture=1");
      await page.getByRole("button", { name: action, exact: true }).click();
      await expect(
        page.getByRole("heading", { name: result, exact: true }),
      ).toBeVisible();
      await test
        .info()
        .attach("tool-result", {
          body: await page.screenshot(),
          contentType: "image/png",
        });
      expect(requests).toEqual([]);
    },
  );
test("voice library is offline and fits narrow screens", async ({ page }) => {
  const requests = await isolate(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/voice-library?fixture=1");
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("zh");
  await expect(page.getByText("46 voices", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: /^Save preset for/ })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: /^Saved preset/ }).first(),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  expect(requests).toEqual([]);
});

for (const path of [
  "/translate-video",
  "/split-stems",
  "/remove-music-from-video",
])
  test(path + " blocks silent video before upload", async ({ page }) => {
    const requests = await isolate(page);
    await page.route(/\/v1\/(sessions|billing\/policy)$/, (route) =>
      route.fulfill({
        json: route.request().url().endsWith("policy")
          ? defaultBillingPolicy
          : { id: "flow", user: null, token: "stub", expiresAt: "2099-01-01" },
      }),
    );
    await page.route(/\/api\/(audio-separation|video-translation)$/, (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ json: { enabled: true } })
        : route.fallback(),
    );
    await page.goto(path);
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles("public/demo/english-silent.mp4");
    await expect(page.locator(".tool-card").getByRole("alert")).toContainText(
      "no audio track",
    );
    await expect(page.locator(".dub-button")).toBeDisabled();
    await page
      .locator("input[type=file]")
      .first()
      .setInputFiles("public/demo/english.mp4");
    await expect(page.locator(".dub-button")).toBeEnabled();
    expect(new URL(page.url()).pathname).toEqual(path);
    expect(requests).toEqual([]);
  });

test("failed status check resumes the same ticket without another upload", async ({
  page,
}) => {
  const requests = await isolate(page);
  let starts = 0,
    polls = 0;
  await page.route(/\/v1\/(sessions|billing\/policy)$/, (route) =>
    route.fulfill({
      json: route.request().url().endsWith("policy")
        ? defaultBillingPolicy
        : { id: "flow", user: null, token: "stub", expiresAt: "2099-01-01" },
    }),
  );
  await page.route(/\/api\/audio-separation(\?|$)/, (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      starts++;
      return route.fulfill({ json: { ticket: "same-ticket" } });
    }
    const id = new URL(req.url()).searchParams.get("job");
    if (!id) return route.fulfill({ json: { enabled: true } });
    expect(id).toEqual("same-ticket");
    return ++polls === 1
      ? route.fulfill({ status: 503, json: { error: { message: "Offline" } } })
      : route.fulfill({ json: { state: "ready", tracks: ["speaker"] } });
  });
  await page.goto("/split-stems");
  await page
    .locator("input[type=file]")
    .setInputFiles("public/demo/english.wav");
  await page.locator(".dub-button").click();
  await expect(page.locator(".tool-error")).toContainText(
    "Checking task status",
  );
  await page.getByRole("button", { name: "Check separation result" }).click();
  await expect(
    page.getByText("Separated audio tracks", { exact: true }),
  ).toBeVisible();
  expect(starts).toBe(1);
  expect(requests).toEqual([]);
});

test("switching tools keeps the header and workbench aligned", async ({
  page,
}) => {
  const requests = await isolate(page);
  const nav = page.getByRole("navigation", { name: "Workbench tools" });
  const heading = page.getByRole("heading", { level: 1 });
  for (const width of [1440, 1024, 720, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/translate-video?fixture=1");
    const geometry = async () => {
      const { x, y, width } = (await nav.boundingBox())!;
      return {
        x,
        y,
        width,
        heading: await heading.evaluate((element) => [
          element.getBoundingClientRect().top,
          getComputedStyle(element).fontSize,
          getComputedStyle(element).textAlign,
        ]),
      };
    };
    const start = await geometry();
    for (const [link, title] of [
      ["Audio Separation", "Split Stems"],
      ["Remove Music", "Remove Music From Video"],
      ["Voice Library", "Voice Library"],
    ]) {
      await nav.getByRole("link", { name: new RegExp("^" + link) }).click();
      await expect(heading).toHaveText(title);
      await expect.poll(geometry).toEqual(start);
    }
    await expect(
      page.getByRole("combobox", { name: "Language", exact: true }),
    ).toHaveCSS("font-size", "16px");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  expect(requests).toEqual([]);
});

test("library speech preserves text and downloads a clearly marked offline sample", async ({
  page,
}) => {
  const requests = await isolate(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/voice-library?fixture=1");
  const open = page
    .getByRole("button", { name: "Create speech with Kore" })
    .first();
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Create speech" });
  const input = dialog.getByLabel("Text to read");
  const generate = dialog.getByRole("button", { name: "Load sample audio" });
  await expect(generate).toBeDisabled();
  await input.fill("A".repeat(401));
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(generate).toBeDisabled();
  await input.fill("Hello!");
  await generate.click();
  const file = page.waitForEvent("download");
  await dialog.getByRole("link", { name: "Download MP3" }).click();
  expect((await file).suggestedFilename()).toBe("speech-sample.mp3");
  await page.keyboard.press("Escape");
  await open.click();
  await expect(input).toHaveValue("Hello!");
  expect(requests).toEqual([]);
});
