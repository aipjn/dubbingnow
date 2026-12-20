import { expect, test } from "@playwright/test";
import { languages, tools } from "../../lib/catalog";

test("header navigation stays compact and the tool landing pages remain linked", async ({
  page,
}) => {
  await page.goto("/?fixture=1#separate-audio");
  await expect(page).toHaveURL(/\/split-stems\?fixture=1$/);
  const desktop = page.getByRole("navigation", { name: "Main navigation" });
  await expect(desktop.getByRole("button", { name: "Tools" })).toHaveCount(0);
  await expect(page.getByRole("banner").getByRole("link", { name: "Start dubbing", exact: true })).toHaveCount(0);
  await page.getByRole("navigation", { name: "Workbench tools" }).getByRole("link", { name: /^Dubbing/ }).click();
  await expect(page).toHaveURL(/\?fixture=1#top$/);
  await expect(
    page.getByRole("switch", { name: "Use fixed test video" }),
  ).toBeChecked();

  for (const href of [
    "/auto-dubbing",
    "/ai-video-dubbing",
    "/voice-dubbing",
    "/audio-dubbing",
  ]) {
    await expect(
      page.locator(`.tools-section a[href="${href}"]`),
    ).toBeVisible();
    await expect(page.locator(`footer a[href="${href}"]`)).toBeVisible();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Open navigation").click();
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(
    mobile.getByRole("link", { name: "AI Video Dubbing" }),
  ).toHaveCount(0);
  await expect(mobile.getByRole("link", { name: "Languages" })).toHaveAttribute(
    "href",
    "/languages",
  );
  await expect(mobile.getByRole("link", { name: "Start dubbing", exact: true })).toHaveCount(0);
  await mobile.getByRole("link", { name: "Home", exact: true }).click();
  await expect(mobile).toBeHidden();
});

test("Home returns to the homepage from desktop and mobile navigation", async ({ page }) => {
  await page.goto("/ai-video-dubbing?fixture=1");
  const desktop = page.getByRole("navigation", { name: "Main navigation" });
  const home = desktop.getByRole("link", { name: "Home", exact: true });
  await expect(home).toHaveAttribute("href", "/");
  await home.click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI Dubbing Online.");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/audio-separation?fixture=1");
  await page.getByLabel("Open navigation").click();
  const mobile = page.getByRole("navigation", { name: "Mobile navigation" });
  await mobile.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await expect(mobile).toBeHidden();
});

test("the fixed-video switch uses the regular Dubbing form and saved result without a backend", async ({
  page,
}) => {
  const backendCalls: string[] = [];
  await page.route(/\/(?:v1|api)\//, (route) => {
    backendCalls.push(new URL(route.request().url()).pathname);
    return route.abort();
  });

  await page.goto("/?fixture=1#dubbing-tool");
  const fixture = page.getByRole("switch", { name: "Use fixed test video" });
  await expect(fixture).toBeChecked();
  await expect(
    page.getByRole("button", { name: "Unlock free trial" }),
  ).toHaveCount(0);
  await expect(
    page.getByText("a-story-worth-sharing.mp4", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Original language")).toHaveValue("en");
  await expect(page.getByLabel("Dub into")).toHaveValue("es");
  await expect(
    page.getByRole("button", { name: "Choose another file" }),
  ).toBeDisabled();

  await page.getByRole("button", { name: "Dub Video", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Fixed test result" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Preview Dialogue" }),
  ).toHaveCount(0);
  const video = page.getByLabel("Dubbed video preview", { exact: true });
  await expect(video).toHaveAttribute("src", "/demo/spanish.mp4");
  await expect
    .poll(() =>
      video.evaluate((element) => (element as HTMLVideoElement).readyState),
    )
    .toBeGreaterThan(0);
  await expect(
    page.getByRole("button", { name: /^Translation at .*Ahora imagina/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Download video" }),
  ).toHaveAttribute("href", "/demo/spanish.mp4");
  expect(backendCalls).toEqual([]);

  await page.getByRole("button", { name: "Dub another" }).click();
  await expect(
    page.getByRole("button", { name: "Dub Video", exact: true }),
  ).toBeEnabled();
  await fixture.uncheck();
  await expect(fixture).not.toBeChecked();
  await expect(
    page.getByRole("button", { name: "Choose a file" }),
  ).toBeEnabled();
  await expect(
    page.getByRole("heading", { name: "Fixed test result" }),
  ).toHaveCount(0);
  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    await expect.poll(() => backendCalls).toContain("/v1/billing/policy");
  }
  await fixture.check();
  await expect(
    page.getByRole("button", { name: "Dub Video", exact: true }),
  ).toBeEnabled();
});

test("Dubbing can display and audition all fixed separation tracks on its timeline", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route(/\/(?:api|v1)\//, (route) => {
    calls.push(route.request().url());
    return route.abort();
  });
  await page.goto("/?fixture=1#dubbing-tool");
  const optIn = page.getByRole("checkbox", { name: /^Separate source audio/ });
  await expect(optIn).not.toBeChecked();
  await optIn.check();
  await page.getByRole("button", { name: "Dub Video", exact: true }).click();
  const timeline = page.getByRole("region", { name: "Dubbing workspace" });
  for (const [name, filename] of [
    ["Dialogue", "dialogue"],
    ["Music", "music"],
    ["Sound effects", "effects"],
  ]) {
    const row = timeline.getByRole("group", { name: `${name} audio track` });
    await expect(row.locator('[data-lane="separated"] i').first()).toBeVisible();
    await expect(
      timeline.getByRole("link", { name: `Download ${name}`, exact: true }),
    ).toHaveAttribute("href", `/demo/separation-${filename}.wav`);
  }
  const ruler = timeline.getByRole("slider", { name: "Timeline playhead" });
  const seek = timeline.getByRole("button", {
    name: /^Translation at .*Ahora imagina/,
  });
  await seek.click();
  await timeline.getByRole("button", { name: "Preview Music", exact: true }).click();
  const music = timeline.getByLabel("Music preview", { exact: true });
  await expect
    .poll(() => music.evaluate((player) => (player as HTMLAudioElement).currentTime))
    .toBeCloseTo(6.02, 1);
  await expect(ruler).toHaveAttribute("aria-valuetext", "00:06.02");
  const mix = page.getByRole("button", {
    name: /Preview mix with music and sound effects/,
  });
  await page.route("**/separation-music.wav", (route) => route.abort(), {
    times: 1,
  });
  await mix.click();
  await expect(page.locator(".result-panel").getByRole("alert")).toContainText(
    "Couldn’t prepare the mix",
  );
  await expect(
    page.getByRole("link", { name: "Download video", exact: true }),
  ).toBeVisible();
  await mix.click();
  const mixed = page.getByLabel("Mixed video preview");
  await expect(mixed).toBeVisible();
  await expect
    .poll(() => mixed.evaluate((el) => (el as HTMLVideoElement).duration))
    .toBeCloseTo(8.87, 0);
  await mixed.evaluate(async (el) => {
    const video = el as HTMLVideoElement;
    await video.play();
  });
  await expect.poll(() => mixed.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThan(0.3);
  await mixed.evaluate(el => (el as HTMLVideoElement).pause());
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download mixed video" }).click();
  await (await download).saveAs(test.info().outputPath("mixed.mp4"));
  await test
    .info()
    .attach("mixed-preview", {
      body: await page.locator(".result-panel").first().screenshot(),
      contentType: "image/png",
    });
  await page.getByRole("button", { name: "Dub another" }).click();
  await expect(optIn).not.toBeChecked();
  expect(calls).toEqual([]);
});

test("Dubbing uploads the isolated dialogue and restores the separated tracks after reload", async ({
  page,
}) => {
  let uploads = 0;
  const downloadedTracks: string[] = [];
  await page.route(/\/api\/audio-separation(?:\?|$)/, (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST") {
      uploads++;
      const expected = Buffer.from('name="audio"; filename="a-story-worth-sharing.wav"');
      expect(request.postDataBuffer()?.includes(expected)).toBe(true);
      return route.fulfill({ status: 202, json: { ticket: "dubbing-stems-job" } });
    }
    if (url.searchParams.has("audio")) {
      const track = url.searchParams.get("track");
      downloadedTracks.push(track || "");
      return route.fulfill({
        path: track === "1" ? "public/demo/spanish.wav" : "public/demo/separation-music.wav",
        contentType: "audio/wav",
      });
    }
    if (url.searchParams.has("job")) {
      expect(url.searchParams.get("job")).toBe("dubbing-stems-job");
      return route.fulfill({ json: { state: "ready", tracks: ["bgm", "speaker", "sfx"] } });
    }
    return route.fulfill({ json: { enabled: true } });
  });
  await page.goto("/");
  await unlock(page);
  await page.getByRole("button", { name: "Load audio example" }).click();
  await page.getByRole("checkbox", { name: /^Separate source audio/ }).check();
  await page.getByRole("button", { name: "Dub Audio Free" }).click();
  const music = page.getByRole("button", { name: "Preview Music", exact: true });
  await expect(music).toBeVisible({ timeout: 15_000 });
  const dubbingUploads = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("dubbingnow.demo.v3") || "null");
    return Object.values(state?.uploads || {}) as { durationSeconds: number }[];
  });
  expect(downloadedTracks[0]).toBe("1");
  expect(dubbingUploads.map(({ durationSeconds }) => durationSeconds)).toEqual([8]);
  await page.reload();
  await expect(music).toBeVisible({ timeout: 15_000 });
  const dialogueRequests = downloadedTracks.filter(i => i === "1").length;
  await page.getByRole("button", { name: /Preview mix with music/ }).click();
  await expect(page.getByRole("link", {name:"Download mixed audio"})).toHaveAttribute("download","dubbed-mix.wav");
  expect(downloadedTracks.filter(i => i === "1")).toHaveLength(dialogueRequests);
  expect(downloadedTracks).toEqual(expect.arrayContaining(["0","2"]));
  expect(uploads).toBe(1);
});

test("Dubbing stops before uploading when separation finds no dialogue", async ({ page }) => {
  await page.route(/\/api\/audio-separation(?:\?|$)/, (route) => {
    const request = route.request();
    if (request.method() === "POST") return route.fulfill({ status: 202, json: { ticket: "no-dialogue" } });
    if (new URL(request.url()).searchParams.has("job"))
      return route.fulfill({ json: { state: "ready", tracks: ["bgm", "sfx"] } });
    return route.fulfill({ json: { enabled: true } });
  });
  await page.goto("/");
  await unlock(page);
  await page.getByRole("button", { name: "Load audio example" }).click();
  await page.getByRole("checkbox", { name: /^Separate source audio/ }).check();
  await page.getByRole("button", { name: "Dub Audio Free" }).click();
  await expect(page.locator(".tool-error")).toContainText("found no dialogue track to dub");
  expect(await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("dubbingnow.demo.v3") || "null");
    return Object.keys(state?.uploads || {}).length;
  })).toBe(0);
});

test("all dubbing routes serve the shared workbench at their own canonical URL", async ({
  request,
}) => {
  const paths = [
    "/",
    ...tools.map(({ slug }) => `/${slug}`),
    ...languages.map(({ slug }) => `/languages/${slug}/dub-video-to-${slug}`),
  ];
  await Promise.all(
    paths.map(async (path) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
      expect(canonical && new URL(canonical).href, path).toBe(
        `https://dubbingnow.com${path}`,
      );
      expect(html.includes('aria-label="Workbench tools"'), path).toBe(true);
      expect(html.includes('id="dubbing-tool"'), path).toBe(true);
    }),
  );
});

test("tool landing pages navigate to the selected workbench and keep the test media setting", async ({
  page,
}) => {
  const backendCalls: string[] = [];
  await page.route(/\/(?:v1|api)\//, (route) => {
    backendCalls.push(new URL(route.request().url()).pathname);
    return route.abort();
  });

  await page.goto("/ai-video-dubbing?fixture=1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AI Video Dubbing",
  );
  const sidebar = page.getByRole("navigation", { name: "Workbench tools" });
  await sidebar.getByRole("link", { name: /^Audio Separation/ }).click();
  await expect(page).toHaveURL(/\/split-stems\?fixture=1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Split Stems");
  await expect(
    page.getByRole("region", { name: "Audio Separation" }),
  ).toBeVisible();
  await sidebar.getByRole("link", { name: /^Dubbing/ }).click();
  await expect(page).toHaveURL(/\/\?fixture=1#top$/);
  await expect(
    page.getByRole("button", { name: "Dub Video", exact: true }),
  ).toBeEnabled();
  await sidebar.getByRole("link", { name: /^Voice Library/ }).click();
  await expect(page).toHaveURL(/\/voice-library\?fixture=1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Voice Library");

  await page.goto("/audio-dubbing?fixture=1");
  await expect(
    page.getByRole("switch", { name: "Use fixed test audio" }),
  ).toBeChecked();
  await expect(page.locator("input[type=file]")).toHaveAttribute(
    "accept",
    ".mp3,.wav,.m4a",
  );
  await expect(page.getByLabel("Loaded audio example preview")).toBeVisible();
  await page.getByRole("button", { name: "Dub Audio", exact: true }).click();
  await expect(page.getByLabel("Dubbed audio preview")).toHaveAttribute(
    "src",
    "/demo/spanish.wav",
  );
  expect(backendCalls).toEqual([]);
});

test("Translate Video has its own search page and connects the existing language pages", async ({ page, request }) => {
  await page.goto("/translate-video?fixture=1");
  await expect(page).toHaveTitle("Translate Video Online — Video Translation in Any Language");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Translate Video");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://dubbingnow.com/translate-video");
  await expect(page.locator("article h2")).toHaveText([
    "Video Translation for Any Platform",
    "Translate Video to English",
    "AI Video Translation",
    "How to Translate a Video in 3 Steps",
    "Voice, Music and Timing",
    "Translate Video to Spanish, Hindi and More",
    "FAQ",
  ]);
  await expect(page.locator("article details")).toHaveCount(8);
  await expect(page.locator("article details").filter({ hasText: "30 target options" })).toHaveCount(2);
  const languageLinks = await page.locator("#translation-languages a").evaluateAll(
    (links) => links.map((link) => link.getAttribute("href")!),
  );
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://dubbingnow.com/translate-video</loc>");
  expect(sitemap).not.toContain("<loc>https://dubbingnow.com/video-translation</loc>");
  expect(new Set(languageLinks).size).toBe(13);
  for (const path of languageLinks) {
    expect(sitemap).toContain(`<loc>https://dubbingnow.com${path}</loc>`);
  }
  await expect(page.locator("#translation-languages a").first()).toHaveText("English translation guide");
  for (const path of ["/", "/auto-dubbing", "/ai-video-dubbing"]) {
    await page.goto(path + "?fixture=1");
    await expect(page.locator("main").getByRole("link", { name: "translate video", exact: true })).toHaveAttribute(
      "href", "/translate-video",
    );
  }
});

test("Video Translation opens in the shared workbench and downloads the saved video and audio", async ({
  page,
  request,
}) => {
  const response = await request.get("/video-translation", { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers()["location"]).toMatch(/\/translate-video$/);

  const backendCalls: string[] = [];
  await page.route(/\/(?:v1|api)\//, (route) => {
    backendCalls.push(new URL(route.request().url()).pathname);
    return route.abort();
  });

  await page.goto("/audio-dubbing?fixture=1");
  const workbench = page.getByRole("navigation", { name: "Workbench tools" });
  const translationLink = workbench.getByRole("link", {
    name: /^Translate Video/,
  });
  await translationLink.click();
  await expect(page).toHaveURL(/\/translate-video\?fixture=1$/);
  await expect(translationLink).toHaveAttribute("aria-current", "page");
  await expect(
    workbench.getByRole("switch", { name: "Use fixed test video" }),
  ).toBeChecked();

  await page.goto("/video-translation?fixture=1");
  await expect(page).toHaveURL(/\/translate-video\?fixture=1$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Translate Video",
  );
  await expect(translationLink).toHaveAttribute("aria-current", "page");
  const tool = page.getByRole("region", { name: "Video Translation" });
  await expect(tool.getByLabel("Target language")).toHaveValue("es");
  await expect(tool.getByLabel("Target language")).toBeDisabled();
  await tool.getByRole("button", { name: "Translate video" }).click();
  await expect(tool.getByLabel("Original English video")).toHaveAttribute(
    "src",
    "/demo/english.mp4",
  );
  const translated = tool.getByLabel("Translated Spanish video");
  await expect
    .poll(() => translated.evaluate((media) => (media as HTMLVideoElement).readyState))
    .toBeGreaterThan(0);
  const download = page.waitForEvent("download");
  await tool.getByRole("link", { name: "Download video" }).click();
  expect((await download).suggestedFilename()).toBe(
    "dubbingnow-spanish-sample.mp4",
  );
  await page.goto("/translate-video?fixture=1");
  await tool.getByRole("button", { name: "Translate video" }).click();
  await expect(tool.getByRole("link", { name: "Download translated audio" })).toHaveAttribute("href", "/demo/spanish-video-track.wav");
  const audioDownload = page.waitForEvent("download");
  await tool.getByRole("link", { name: "Download translated audio" }).click();
  expect((await audioDownload).suggestedFilename()).toBe("dubbingnow-spanish-sample.wav");

  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await tool.getByRole("button", { name: "Back to setup" }).click();
  await expect(tool.getByRole("button", { name: "Translate video" })).toBeEnabled();
  expect(backendCalls).toEqual([]);
});

test("Video Translation previews a custom local video when Seed Audio is not configured", async ({
  page,
}) => {
  await page.route("**/api/video-translation", (route) =>
    route.fulfill({ json: { enabled: false } }),
  );
  await page.goto("/translate-video");
  const tool = page.getByRole("region", { name: "Video Translation" });
  const input = tool.locator("input[type=file]");
  await input.setInputFiles("public/demo/english.wav");
  await expect(tool.getByRole("alert")).toContainText(
    "Choose an MP4 or MOV video.",
  );
  await input.setInputFiles("public/demo/english.mp4");
  await expect(tool.getByRole("alert")).toHaveCount(0);
  await tool.getByLabel("Target language").selectOption("fr");
  await expect(tool.getByLabel("Source video preview")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(tool.getByRole("button", { name: "Translate video" })).toBeDisabled();
  await expect(tool.getByLabel("Translated Spanish video")).toHaveCount(0);
});

test("Video Translation submits once and can retry combining the returned audio", async ({
  page,
}) => {
  let submissions = 0;
  let downloads = 0;
  await page.route(/\/api\/video-translation(?:\?|$)/, async (route) => {
    const request = route.request();
    const params = new URL(request.url()).searchParams;
    if (request.method() === "POST") {
      submissions++;
      const body = request.postDataBuffer();
      expect(body?.includes(Buffer.from('name="video"; filename="english.mp4"'))).toBe(true);
      expect(body?.includes(Buffer.from("es-ES"))).toBe(true);
      await route.fulfill({ status: 202, json: { ticket: "test-job" } });
    } else if (params.has("audio")) {
      expect(params.get("job")).toBe("test-job");
      await route.fulfill({
        path: ++downloads === 1 ? "public/demo/spanish.wav" : "public/demo/english.wav",
        contentType: "audio/wav",
      });
    } else if (params.has("job")) {
      expect(params.get("job")).toBe("test-job");
      await route.fulfill({ json: { state: "ready" } });
    } else {
      await route.fulfill({ json: { enabled: true } });
    }
  });
  await page.goto("/translate-video");
  const tool = page.getByRole("region", { name: "Video Translation" });
  await tool.locator("input[type=file]").setInputFiles("public/demo/english.mp4");
  await tool.getByRole("button", { name: "Translate video" }).click();
  await expect(tool.getByRole("alert")).toContainText("audio timing is incorrect");
  await expect(tool.getByRole("link", { name: "Download translated audio" })).toBeVisible();
  await tool.getByRole("button", { name: "Check translation result" }).click();
  await expect(tool.getByLabel("Translated Spanish (Spain) video")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(tool.getByRole("link", { name: "Download video" })).toHaveAttribute(
    "download",
    /\.mp4$/,
  );
  const audio = tool.getByRole("link", { name: "Download translated audio" });
  await expect(audio).toHaveAttribute("href", /^blob:/);
  await expect(audio).toHaveAttribute("download", "translated-audio.wav");
  const download = page.waitForEvent("download");
  await audio.click();
  expect((await download).suggestedFilename()).toBe("translated-audio.wav");
  expect(downloads).toBe(2);
  expect(submissions).toBe(1);
});

test("split stems and music removal samples play and download without an API", async ({ page, request }) => {
  const paths = ["/remove-music-from-video", "/split-stems"];
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("<loc>https://dubbingnow.com/audio-separation</loc>");
  for (const path of paths) {
    expect(sitemap).toContain(`<loc>https://dubbingnow.com${path}</loc>`);
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect((await response.text()).match(/rel="canonical" href="([^"]+)"/)?.[1]).toBe(`https://dubbingnow.com${path}`);
  }
  const legacy = await request.get("/audio-separation?fixture=1", { maxRedirects: 0 });
  expect(legacy.status()).toBe(301);
  expect(legacy.headers().location).toBe("/split-stems?fixture=1");

  const apiRequests: string[] = [];
  await page.route(/\/(?:v1|api)\//, (route) => {
    apiRequests.push(new URL(route.request().url()).pathname);
    return route.abort();
  });
  await page.goto("/split-stems?fixture=1");
  await expect(page).toHaveTitle("Split Stems: Separate Any Audio Into Individual Tracks");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Split Stems");
  await expect(page.locator("article [data-stems-copy] h2")).toHaveText([
    "What You Get",
    "Audio Separator for Any Audio",
    "Separate Vocals From Music",
    "How to Split Stems in 3 Steps",
    "Split Stems for Dubbing",
    "How This Compares With a Stem Splitter",
    "FAQ",
  ]);
  await expect(page.locator("#faq details")).toHaveCount(5);
  const copy = (await page.locator("[data-stems-copy]").allTextContents()).join(" ");
  const words = copy.match(/[\p{L}\p{N}]+(?:[’-][\p{L}\p{N}]+)*/gu) ?? [];
  expect(words.length).toBeGreaterThanOrEqual(900);
  expect(words.length).toBeLessThanOrEqual(1100);
  expect(copy).not.toMatch(/\b(?:karaoke|acapella|instrumental|audio splitter|vocal remover)\b/i);
  expect(copy.match(/\bsplit audio\b/gi)).toEqual(["split audio"]);
  const dubbingLinks = page.locator("#dubbing a");
  expect(await dubbingLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    .toEqual(["/audio-dubbing", "/voice-dubbing", "/auto-dubbing"]);
  expect(new Set(await dubbingLinks.allTextContents()).size).toBe(3);
  for (const example of await page.locator("#what-you-get audio").all()) {
    const source = await example.getAttribute("src");
    expect((await request.get(source!)).ok()).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole("switch", { name: "Use fixed test audio" })).toBeChecked();
  const separation = page.getByRole("region", { name: "Audio Separation" });
  await separation.getByRole("button", { name: "Separate audio", exact: true }).click();
  for (const name of ["Dialogue", "Music", "Sound effects"]) {
    const track = separation.getByLabel(name, { exact: true });
    await expect.poll(() => track.evaluate((audio) => (audio as HTMLAudioElement).readyState)).toBeGreaterThan(0);
    await expect(separation.getByRole("link", { name: `Download ${name}`, exact: true })).toHaveAttribute("download", /\.wav$/);
  }
  await page.goto("/remove-music-from-video?fixture=1");
  await expect(page).toHaveTitle("Remove Music From Video — Keep the Voice");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Remove Music From Video");
  await expect(page.locator("article h2")).toHaveText([
    "Remove Background Music From Video",
    "Keep the Voice, Remove the Music",
    "Remove Music From Video Free",
    "How to Remove Music in 3 Steps",
    "Then Dub It in Another Language",
    "FAQ",
  ]);
  await expect(page.locator("article details")).toHaveCount(5);
  for (const path of ["/audio-dubbing", "/auto-dubbing", "/translate-video", "/pricing"]) {
    await expect(page.locator(`article a[href="${path}"]`)).toBeVisible();
  }
  const removal = page.getByRole("region", { name: "Remove Music From Video" });
  await removal.getByRole("button", { name: "Remove music", exact: true }).click();
  await expect(removal.getByLabel("Original video with music")).toHaveAttribute("src", "/demo/separation-mix.mp4");
  const cleaned = removal.getByLabel("Video without background music", { exact: true });
  await expect(cleaned).toHaveAttribute("src", "/demo/separation-without-music.mp4");
  await expect.poll(() => cleaned.evaluate((video) => (video as HTMLVideoElement).readyState)).toBeGreaterThan(0);
  await expect(removal.getByRole("link", { name: "Download video" })).toHaveAttribute("download", "video-without-music.mp4");
  const download = page.waitForEvent("download");
  await removal.getByRole("link", { name: "Download audio" }).click();
  expect((await download).suggestedFilename()).toBe("audio-without-music.wav");
  expect(apiRequests).toEqual([]);
});

test("music removal stays available in the homepage workbench and has editorial links from both dubbing pages", async ({ page }) => {
  await page.goto("/remove-music-from-video?fixture=1");
  const workbench = page.getByRole("navigation", { name: "Workbench tools" });
  await expect(workbench.getByRole("switch")).toBeChecked();
  await workbench.getByRole("link", { name: /^Dubbing/ }).click();
  await expect(page).toHaveURL(/\/\?fixture=1#top$/);
  const removeMusic = workbench.getByRole("link", { name: /^Remove Music/ });
  await expect(removeMusic).toHaveAttribute("href", "/remove-music-from-video?fixture=1");
  await expect(page.locator('main a[href^="/remove-music-from-video"]')).toHaveCount(1);
  await removeMusic.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Remove Music From Video");
  for (const [path, anchor] of [
    ["/audio-dubbing", "remove background music from the video"],
    ["/auto-dubbing", "remove music from your video"],
  ]) {
    await page.goto(path + "?fixture=1");
    await expect(page.getByRole("link", { name: anchor, exact: true })).toHaveAttribute(
      "href", "/remove-music-from-video",
    );
  }
});

test("AI Voiceover route is removed and excluded from sitemap", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("<loc>https://dubbingnow.com/ai-voiceover</loc>");
  expect((await request.get("/ai-voiceover")).status()).toBe(404);
});

test("separation extracts WAV from video", async ({ page }) => {
  let submissions = 0;
  await page.route(/\/api\/audio-separation(?:\?|$)/, (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST") {
      const body = request.postDataBuffer();
      expect(body?.includes(Buffer.from('name="audio"; filename="english-audio.wav"'))).toBe(true);
      expect(body?.includes(Buffer.from("WAVE"))).toBe(true);
      submissions++;
      return route.fulfill({ status: 202, json: { ticket: "test-job" } });
    }
    if (url.searchParams.has("audio")) return route.fulfill({ path: "public/demo/english.wav", contentType: "audio/wav" });
    if (url.searchParams.has("job")) return route.fulfill({ json: { state: "ready", tracks: ["bgm", "speaker"] } });
    return route.fulfill({ json: { enabled: true } });
  });

  await page.goto("/split-stems");
  const separation = page.getByRole("region", { name: "Audio Separation" });
  await separation.locator('input[type="file"]').setInputFiles("public/demo/english.mp4");
  await separation.getByRole("button", { name: "Separate audio", exact: true }).click();
  await expect(separation.getByRole("link", { name: "Download Music" })).toHaveAttribute("href", /track=0$/);
  await expect(separation.getByRole("link", { name: "Download Dialogue" })).toHaveAttribute("href", /track=1$/);
  expect(submissions).toBe(1);
});

test("music removal remuxes dialogue and effects without fetching the music track", async ({ page }) => {
  const tracks: string[] = [];
  await page.route(/\/api\/audio-separation(?:\?|$)/, (route) => {
    const request = route.request();
    const { searchParams } = new URL(request.url());
    if (request.method() === "POST") {
      expect(request.postDataBuffer()?.includes(Buffer.from("WAVE"))).toBe(true);
      return route.fulfill({ status: 202, json: { ticket: "remove-music-job" } });
    }
    if (searchParams.has("audio")) {
      const index = searchParams.get("track") ?? "";
      tracks.push(index);
      return route.fulfill({
        path: index === "1" ? "public/demo/separation-dialogue.wav" : "public/demo/separation-effects.wav",
        contentType: "audio/wav",
      });
    }
    if (searchParams.has("job"))
      return route.fulfill({ json: { state: "ready", tracks: ["bgm", "speaker", "sfx"] } });
    return route.fulfill({ json: { enabled: true } });
  });
  await page.goto("/remove-music-from-video");
  const tool = page.getByRole("region", { name: "Remove Music From Video" });
  await tool.locator('input[type="file"]').setInputFiles("public/demo/separation-mix.mp4");
  await tool.getByRole("button", { name: "Remove music", exact: true }).click();
  const cleaned = tool.getByLabel("Video without background music", { exact: true });
  await expect(cleaned).toHaveAttribute("src", /^blob:/);
  await expect.poll(() => cleaned.evaluate((video) => (video as HTMLVideoElement).readyState)).toBeGreaterThan(0);
  const audio = tool.getByRole("link", { name: "Download audio" });
  await expect(audio).toHaveAttribute("download", "audio-without-music.wav");
  await expect(audio).toHaveAttribute("href", /^blob:/);
  expect(await audio.evaluate(async (link) => {
    const blob = await (await fetch((link as HTMLAnchorElement).href)).blob();
    return await blob.slice(8, 12).text();
  })).toBe("WAVE");
  expect(tracks).toEqual(["1", "2"]);
});

test("workbench links open their pages and browser history follows the current tool", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const tools = page.getByRole("navigation", { name: "Workbench tools" });
  const dubbing = tools.getByRole("link", { name: /^Dubbing/ });
  await expect(dubbing).toHaveAttribute("aria-current", "page");

  const separateAudio = tools.getByRole("link", { name: /^Audio Separation/ });
  await expect(separateAudio).toHaveAttribute("href", "/split-stems");
  await separateAudio.click();
  await expect(page).toHaveURL(/\/split-stems$/);
  await expect(separateAudio).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("region", { name: "Audio Separation" }).getByRole("button", { name: "Separate audio" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Load audio example" }),
  ).toHaveCount(0);

  await expect(tools.getByRole("link", { name: /voiceover/i })).toHaveCount(0);
  const translation = tools.getByRole("link", { name: /^Translate Video/ });
  await expect(translation).toHaveAttribute("href", "/translate-video");
  await translation.click();
  await expect(page).toHaveURL(/\/translate-video$/);
  await expect(
    page.getByRole("region", { name: "Video Translation" }).getByLabel("Target language"),
  ).toBeVisible();
  const removeMusic = tools.getByRole("link", { name: /^Remove Music/ });
  await expect(removeMusic).toHaveAttribute("href", "/remove-music-from-video");
  await removeMusic.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Remove Music From Video");
  await expect(removeMusic).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "Remove music", exact: true })).toBeVisible();
  const voiceLibrary = tools.getByRole("link", { name: /^Voice Library/ });
  await expect(voiceLibrary).toHaveAttribute("href", "/voice-library");
  await voiceLibrary.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Voice Library");
  await expect(voiceLibrary).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("combobox", { name: "Language", exact: true })).toHaveValue("en");
  await page.goBack();
  await expect(removeMusic).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(translation).toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(separateAudio).toHaveAttribute("aria-current", "page");
  await page.goForward();
  await expect(translation).toHaveAttribute("aria-current", "page");
  await dubbing.click();
  await expect(dubbing).toHaveAttribute("aria-current", "page");
  await expect(page).toHaveURL(/\/#top$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AI Dubbing Online.",
  );

  await page.goto("/");
  await expect(
    page.getByText("30s free trial", { exact: false }),
  ).toBeVisible();
  await page
    .locator(".hero")
    .screenshot({ path: testInfo.outputPath("workbench-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page
    .locator(".hero")
    .screenshot({ path: testInfo.outputPath("workbench-mobile.png") });
});

test("the Dubbing sidebar link returns to the very top on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto("/translate-video?fixture=1");
  const workbench = page.getByRole("navigation", { name: "Workbench tools" });
  await expect(workbench.getByRole("switch")).toBeChecked();
  const dubbing = workbench.getByRole("link", { name: /^Dubbing/ });
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.evaluate(() => window.scrollTo({ top: 165, behavior: "instant" }));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await dubbing.click();
    await expect(page).toHaveURL(/\/\?fixture=1#top$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI Dubbing Online.");
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test("sample upload completes in the current page and can start another job", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await unlock(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AI Dubbing Online.",
  );
  await expect(page.getByText("30s free trial")).toBeVisible();
  await page.getByRole("button", { name: "Load audio example" }).click();
  await expect(page.getByText("a-story-worth-sharing.wav")).toBeVisible();
  await page.getByRole("button", { name: "Dub Audio Free" }).click();
  await expect(
    page.getByRole("heading", { name: "Meet your sample result." }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(
    page.getByText("Your selected file has not been translated.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Download sample" }),
  ).toHaveAttribute("href", "/demo/spanish.wav");
  await expect(
    page.locator("audio[aria-label='Dubbed audio preview']"),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Download sample" }),
  ).toBeVisible();
  const workbench = page.getByRole("navigation", { name: "Workbench tools" });
  await workbench.getByRole("link", { name: /^Translate Video/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Translate Video");
  await workbench.getByRole("link", { name: /^Dubbing/ }).click();
  await expect(page).toHaveURL(/\/#top$/);
  await expect(page.getByRole("link", { name: "Download sample" })).toBeVisible();
  const scrollAfterRestore = await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return window.scrollY;
  });
  expect(scrollAfterRestore).toBe(0);
  await page.getByRole("button", { name: "Dub another" }).click();
  await expect(
    page.getByRole("button", { name: "Dub Video Free" }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
});

test("cancelling returns demo allowance and enables a fresh job", async ({
  page,
}) => {
  await page.goto("/");
  await unlock(page);
  await expect(page.getByText("30s free trial")).toBeVisible();
  await page.getByRole("button", { name: "Load audio example" }).click();
  await page.getByRole("button", { name: "Dub Audio Free" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Dubbing progress" }),
  ).toBeVisible();
  await expect(
    page.getByText("Waiting to start", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByText("30s free trial")).toBeVisible();
  await unlock(page);
  await expect(
    page.getByRole("button", { name: "Dub Audio Free" }),
  ).toBeEnabled();
});

test("dubbing workspace links preview, timeline and optional review without using a model", async ({
  page,
}, testInfo) => {
  const external: string[] = [];
  await page.route("**/*", async (route) => {
    if (new URL(route.request().url()).hostname !== "127.0.0.1") {
      external.push(route.request().url());
      await route.abort();
    } else await route.continue();
  });
  await page.goto("/ai-video-dubbing");
  await unlock(page);
  await page.getByRole("button", { name: "Load video example" }).click();
  await page.getByRole("button", { name: "Dub Video Free" }).click();
  const workspace = page.getByRole("region", { name: "Dubbing workspace" });
  await expect(workspace).toBeVisible();
  await expect(
    workspace.getByRole("progressbar", { name: "Dubbing progress" }),
  ).toBeVisible();
  const video = workspace.getByLabel("Dubbed video preview");
  await expect(video).toBeVisible({ timeout: 15_000 });
  await expect(workspace.locator('[data-lane="original"] i')).not.toHaveCount(
    0,
  );
  await expect(workspace.locator('[data-lane="dubbed"] i')).not.toHaveCount(0);
  const slider = workspace.getByRole("slider", { name: "Timeline playhead" });
  await workspace
    .getByRole("button", { name: /^Translation at .*Ahora imagina/ })
    .click();
  await expect(slider).toHaveAttribute("aria-valuetext", "00:06.02");
  await expect
    .poll(() =>
      video.evaluate((media) => (media as HTMLVideoElement).currentTime),
    )
    .toBeCloseTo(6.02, 1);
  await workspace
    .getByRole("button", { name: "Original", exact: true })
    .click();
  await expect
    .poll(() =>
      workspace
        .getByLabel("Original video preview")
        .evaluate((media) => (media as HTMLVideoElement).currentTime),
    )
    .toBeCloseTo(6.02, 1);
  await workspace.getByRole("button", { name: "Play", exact: true }).click();
  await expect
    .poll(() =>
      workspace
        .getByLabel("Original video preview")
        .evaluate((media) => (media as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(6.02);
  await workspace.getByRole("button", { name: "Pause", exact: true }).click();
  await slider.focus();
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", "00:00.00");
  await workspace.getByRole("button", { name: "Zoom in" }).click();
  await expect(workspace.getByText("200%", { exact: true })).toBeVisible();
  await workspace.getByRole("button", { name: "Zoom out" }).click();
  await expect(
    workspace.getByText("Illustrative scores", { exact: false }),
  ).toHaveCount(0);
  await workspace.getByRole("button", { name: "AI review" }).click();
  await workspace.getByRole("button", { name: "View sample review" }).click();
  await expect(
    workspace.getByText("Sample review · Illustrative scores"),
  ).toBeVisible();
  await expect(
    workspace.getByRole("meter", { name: "Pronunciation" }),
  ).toHaveAttribute("value", "92");
  await workspace.screenshot({
    path: testInfo.outputPath("workspace-desktop.png"),
  });
  await workspace.getByRole("button", { name: "Apply to draft" }).click();
  const translation = workspace.getByRole("textbox", {
    name: "Translated text",
  });
  await expect(translation).toHaveValue(
    "Ahora imagina contar tu historia en otro idioma.",
  );
  await translation.fill("Imagina tu historia en otro idioma.");
  await expect(
    workspace.getByText("Preview and download use the generated wording.", {
      exact: false,
    }),
  ).toBeVisible();
  await workspace.getByRole("button", { name: "Reset" }).click();
  await expect(translation).toHaveValue(
    "Ahora imagina tu historia, en otro idioma.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await workspace.screenshot({
    path: testInfo.outputPath("workspace-mobile.png"),
  });
  expect(external).toEqual([]);
});

test("audio tool rejects video and explicit same-language dubbing is rejected", async ({
  page,
}) => {
  await page.goto("/audio-dubbing");
  await unlock(page);
  await page.locator("input[type=file]").setInputFiles({
    name: "video.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("fake"),
  });
  await expect(page.locator(".tool-error")).toContainText("MP3 or WAV");
  await page.getByRole("button", { name: "Load audio example" }).click();
  await page.getByLabel("Original language").selectOption("es");
  await expect(page.getByRole("button", { name: "Dub Audio Free" })).toBeDisabled();
  await expect(page.locator(".tool-error")).toContainText(
    "different target language",
  );
});

test("language page selects its target; mobile upload and action fit in the first screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/languages/french/dub-video-to-french");
  await expect(page.getByLabel("Dub into")).toHaveValue("fr");
  // Wait for the session-backed tool to finish its initial remount before measuring.
  await expect(
    page.getByText("30s free trial", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Choose a file" }),
  ).toBeVisible();
  const upload = await page
    .getByRole("button", { name: "Choose a file" })
    .boundingBox();
  const action = await page
    .getByRole("button", { name: "Dub Video Free" })
    .boundingBox();
  expect(upload && upload.y + upload.height).toBeLessThan(844);
  expect(action && action.y + action.height).toBeLessThan(844);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("pricing cannot take demo payments; FAQ opens; tools are linked", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/pricing")).text();
  expect(html).toContain('data-amount-minor="1900">$19 per month</td>');
  expect(html).toContain('data-amount-minor="4900">$49 per month</td>');
  await page.goto("/pricing");
  const subscriptions = page.getByRole("link", {
    name: "Subscriptions are opening soon",
  });
  await expect(subscriptions).toHaveCount(2);
  for (const link of await subscriptions.all())
    await expect(link).toHaveAttribute("href", "/contact");
  await expect(
    page.getByRole("link", { name: "Create free account" }),
  ).toHaveAttribute("href", "/register");
  await expect(page.getByText("500 credits", { exact: true })).toBeVisible();
  await page
    .locator("summary")
    .filter({ hasText: "How are credits counted?" })
    .click();
  await expect(
    page.getByText("A minute costs 10 credits in standard mode", {
      exact: false,
    }),
  ).toBeVisible();
  await page.goto("/auto-dubbing");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Auto Dubbing",
  );
  await expect(page.locator(".tools-grid > a")).toHaveCount(3);
});

test("SEO HTML, sitemap and real not-found responses are available", async ({
  request,
}) => {
  const home = await request.get("/");
  const html = await home.text();
  expect(home.status()).toBe(200);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  expect(canonical && new URL(canonical).href).toBe("https://dubbingnow.com/");
  expect(html).toContain(
    "<title>DubbingNow - AI Dubbing Online, Dub Videos in Any Language</title>",
  );
  expect(html).toContain(
    "AI dubbing for videos and audio with up to four speakers. Translate into 12 languages, choose a cloned or preset voice, and preview your dub online.",
  );
  expect(html).toContain("SoftwareApplication");
  expect(html).toContain("How do I dub a video into another language?");
  expect(html).not.toContain('"@type":"FAQPage"');
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/auto-dubbing");
  expect(sitemap).toContain("<loc>https://dubbingnow.com/translate-video</loc>");
  expect(sitemap).not.toContain("<loc>https://dubbingnow.com/video-translation</loc>");
  expect(sitemap).toContain("/languages/spanish/dub-video-to-spanish");
  expect(sitemap).toContain("<loc>https://dubbingnow.com/refund-policy</loc>");
  expect(sitemap).not.toContain("/billing/return");
  expect((await request.get("/not-a-tool")).status()).toBe(404);
});

async function unlock(page: import("@playwright/test").Page) {
  await page.getByLabel("Demo verification", { exact: true }).check();
  await page.getByRole("button", { name: "Unlock free trial" }).click();
  await expect(
    page.getByRole("button", { name: "Unlock free trial" }),
  ).toHaveCount(0);
}

test("video and audio demos play on desktop and mobile without horizontal overflow", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  for (const label of [
    "English original video sample",
    "Spanish dubbed video sample",
    "English original sample",
    "Spanish dubbed sample",
  ]) {
    const player = page.getByLabel(label, { exact: true });
    await player.scrollIntoViewIfNeeded();
    await player.evaluate(async (element) => {
      const media = element as HTMLMediaElement;
      media.muted = true;
      await media.play();
    });
    await expect
      .poll(() =>
        player.evaluate((element) => (element as HTMLMediaElement).currentTime),
      )
      .toBeGreaterThan(0);
    await player.evaluate((element) => (element as HTMLMediaElement).pause());
  }
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    expect(
      await page
        .locator(".select-wrap select")
        .first()
        .evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    ).toBeGreaterThanOrEqual(16);
    await page.screenshot({
      path: testInfo.outputPath(`home-${width}.png`),
      fullPage: true,
    });
    if (width === 1440 || width === 390) {
      await page
        .locator(".hero")
        .screenshot({ path: testInfo.outputPath(`hero-${width}.png`) });
      await page
        .locator(".sample-section")
        .screenshot({ path: testInfo.outputPath(`samples-${width}.png`) });
    }
  }
});

test("sample actions show loading, preview, next steps, and a recoverable fetch error", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("30s free trial")).toBeVisible();
  await page.route("**/demo/english.mp4", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.getByRole("button", { name: "Load video example" }).click();
  await expect(page.locator(".sample-actions")).toHaveAttribute(
    "aria-busy",
    "true",
  );
  await expect(page.getByRole("status")).toContainText("Video example loaded");
  await expect(page.getByLabel("Loaded video example preview")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Dub Video Free" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Load audio example" }).click();
  await expect(page.getByRole("status")).toContainText("Audio example loaded");
  await expect(page.getByLabel("Loaded audio example preview")).toBeVisible();
  await expect(page.getByLabel("Loaded video example preview")).toHaveCount(0);
  await page.route("**/demo/english.wav", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.getByRole("button", { name: "Load audio example" }).click();
  await expect(page.locator(".tool-error[role=alert]")).toContainText(
    "The sample is unavailable",
  );
  await expect(
    page.getByRole("button", { name: "Load audio example" }),
  ).toBeEnabled();
});
