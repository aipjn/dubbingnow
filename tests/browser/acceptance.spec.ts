import { test, expect, type Page } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";
import { languages, tools, seedToolPages } from "../../lib/catalog";
const doc = readFileSync("keywords-lock.md", "utf8");
function rows(section: string) {
  return doc
    .split(section)[1]
    .split("\n## ")[0]
    .split("\n")
    .filter((l) => l.startsWith("| `/"))
    .map((l) =>
      l
        .split(/(?<!\\)\|/)
        .slice(1, -1)
        .map((v) => v.trim().replaceAll("`", "").replaceAll("\\|", "|")),
    );
}
const locked = rows("## Title、H1 与 canonical 基线");
const descriptions = new Map(
  rows("## Meta description 基线").map(([p, d]) => [p, d]),
);
const privatePages = rows("## 不承接搜索关键词的业务页面");
const publicRoutes = [...locked.map(([path]) => path), "/refund-policy"];
const routes = [
  ...publicRoutes,
  ...privatePages.map(([path]) => path),
  "/voice-library",
  "/admin/costs",
];
const screens = [
  [375, 812],
  [390, 844],
  [768, 1024],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
const core = [
  "/",
  "/audio-dubbing",
  "/translate-video",
  "/split-stems",
  "/remove-music-from-video",
  "/voice-library",
  "/pricing",
  "/admin/costs",
];
const label = (path: string) => path.slice(1).replaceAll("/", "-") || "home";
async function isolate(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (
      msg.type() === "error" &&
      !msg.text().startsWith("Failed to load resource:")
    )
      errors.push(msg.text().slice(0, 300));
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (
      r.status() >= 400 &&
      ["image", "script", "stylesheet", "media"].includes(
        r.request().resourceType(),
      )
    )
      errors.push(r.url());
  });
  await page.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (
      url.hostname === "127.0.0.1" &&
      r.request().method() === "GET" &&
      ["/api/audio-separation", "/api/video-translation"].includes(url.pathname)
    )
      return r.fulfill({ json: { enabled: true } });
    if (url.hostname !== "127.0.0.1" || /^\/(api|v1)\//.test(url.pathname))
      return r.abort();
    return r.continue();
  });
  return errors;
}
test("SEO inventory, redirect and robots", async ({ request }) => {
  const staticPaths = readdirSync("app", { recursive: true, encoding: "utf8" })
    .filter((p) => p.endsWith("page.tsx") && !p.includes("["))
    .map((p) => "/" + p.split("/").slice(0, -1).join("/"));
  for (const path of staticPaths)
    expect(routes, "New route needs coverage: " + path).toContain(path);
  const xml = await (await request.get("/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(locs.sort()).toEqual(
    publicRoutes.map((p) => "https://dubbingnow.com" + p).sort(),
  );
  for (const path of [
    ...tools.map((t) => "/" + t.slug),
    ...seedToolPages.map((t) => t.path),
    ...languages.map((l) => "/languages/" + l.slug + "/dub-video-to-" + l.slug),
  ])
    expect(publicRoutes).toContain(path);
  const robots = await (await request.get("/robots.txt")).text();
  for (const path of [
    "/admin",
    "/account",
    "/auth/",
    "/billing/",
    "/register",
    "/login",
  ])
    expect(robots).toContain("Disallow: " + path);
  const res = await request.get("/audio-separation", { maxRedirects: 0 });
  expect(res.status()).toBe(301);
  expect(res.headers().location).toMatch(/\/split-stems$/);
});
for (const path of routes) {
  test("SEO & layout " + path, async ({ page }, info) => {
    const errors = await isolate(page);
    const res = await page.goto(
      path === "/voice-library" ? path + "?fixture=1" : path,
      { waitUntil: "load" },
    );
    expect(res?.status()).toBe(200);
    const record = locked.find((r) => r[0] === path);
    const internal = privatePages.find((r) => r[0] === path);
    const heading = page.locator("h1");
    await expect(heading).toHaveCount(1);
    if (record || internal) {
      await expect.soft(page).toHaveTitle(record?.[1] ?? internal![2]);
      expect
        .soft((await heading.innerText()).replace(/\s+/g, " ").trim())
        .toBe(record?.[2] ?? internal![3]);
    }
    if (internal || path === "/admin/costs") {
      await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        /noindex/,
      );
      await expect(page.locator("link[rel=canonical]")).toHaveCount(0);
    } else {
      const canonical = await page
        .locator("link[rel=canonical]")
        .getAttribute("href");
      expect
        .soft(new URL(canonical!).href)
        .toBe(new URL(record?.[3] ?? path, "https://dubbingnow.com").href);
      if (descriptions.has(path))
        await expect
          .soft(page.locator("meta[name=description]"))
          .toHaveAttribute("content", descriptions.get(path)!);
    }
    for (const json of await page
      .locator('script[type="application/ld+json"]')
      .allTextContents())
      expect(JSON.parse(json)).toBeTruthy();
    const links = await page
      .locator('a[href^="/"]')
      .evaluateAll((as) =>
        as.map((a) => new URL((a as HTMLAnchorElement).href).pathname),
      );
    for (const href of new Set(links))
      if (!href.startsWith("/demo/")) expect.soft(routes, href).toContain(href);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const [width, height] of core.includes(path)
      ? screens
      : [screens[1], screens[4]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const layout = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        clipped: [...document.querySelectorAll("button,select")]
          .filter(
            (e) =>
              e.clientWidth &&
              e.scrollWidth > e.clientWidth + 2 &&
              getComputedStyle(e).textOverflow !== "ellipsis",
          )
          .map(
            (e) => e.getAttribute("aria-label") || e.textContent?.slice(0, 42),
          ),
      }));
      expect
        .soft(layout.width, "horizontal overflow at " + width)
        .toBeLessThanOrEqual(width);
      expect.soft(layout.clipped, "clipped controls at " + width).toEqual([]);
      await info.attach(label(path) + "-" + width, {
        path: await capture(
          page,
          info.outputPath(label(path) + "-" + width + ".jpg"),
        ),
        contentType: "image/jpeg",
      });
    }
    if (path === "/voice-library") {
      await page
        .getByRole("combobox", { name: "Language", exact: true })
        .selectOption("zh");
      await expect(page.getByText("46 voices", { exact: true })).toBeVisible();
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
        await info.attach("chinese-" + width, {
          path: await capture(page, info.outputPath("zh-" + width + ".jpg")),
          contentType: "image/jpeg",
        });
      }
    }
    expect(errors).toEqual([]);
  });
}
async function capture(page: Page, path: string) {
  await page.screenshot({
    path,
    fullPage: true,
    // Playwright's default caret masking mutates SSR inputs during hydration.
    caret: "initial",
    style: "nextjs-portal { visibility:hidden !important }",
    animations: "disabled",
    type: "jpeg",
    quality: 75,
  });
  return path;
}
