import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(baseURL + "/") &&
    !/^\/(api|v1)\//.test(new URL(r.request().url()).pathname)
      ? r.continue()
      : r.abort(),
  );
});
for (const scenario of [
  "429",
  "500",
  "timeout",
  "empty tracks",
  "processing failed",
]) {
  test("split stems recovery " + scenario, async ({ page }, info) => {
    let starts = 0,
      checks = 0;
    await page.route(/\/api\/audio-separation(\?|$)/, async (r) => {
      if (r.request().method() === "POST") {
        starts++;
        if (starts === 1) {
          if (scenario === "timeout") return r.abort("timedout");
          if (["429", "500"].includes(scenario))
            return r.fulfill({
              status: Number(scenario),
              json: { error: { message: "Outage " + scenario } },
            });
        }
        return r.fulfill({ json: { ticket: "job-" + starts } });
      }
      if (!r.request().url().includes("job="))
        return r.fulfill({ json: { enabled: true } });
      checks++;
      if (checks === 1 && scenario === "empty tracks")
        return r.fulfill({ json: { state: "ready", tracks: [] } });
      if (checks === 1 && scenario === "processing failed")
        return r.fulfill({
          json: { state: "failed", message: "Provider failed" },
        });
      return r.fulfill({ json: { state: "ready", tracks: ["speaker"] } });
    });
    await page.goto("/split-stems");
    await page
      .locator("input[type=file]")
      .setInputFiles("public/demo/english.wav");
    const submit = page.locator(".dub-button");
    await expect(submit).toBeEnabled();
    await submit.evaluate((el) => {
      (el as HTMLButtonElement).click();
      (el as HTMLButtonElement).click();
    });
    await expect(page.locator(".tool-error")).toContainText(
      scenario === "empty tracks"
        ? "No audio tracks"
        : scenario === "processing failed"
          ? "Provider failed"
          : scenario === "timeout"
            ? "Upload stopped"
            : "Outage " + scenario,
    );
    expect(starts).toBe(1);
    await expect(page).toHaveURL(/\/split-stems$/);
    await info.attach("error", {
      body: await page.screenshot(),
      contentType: "image/png",
    });
    await submit.click();
    await expect(
      page.getByText("Separated audio tracks", { exact: true }),
    ).toBeVisible();
    expect(starts).toBe(scenario === "empty tracks" ? 1 : 2);
    await expect(page).toHaveURL(/\/split-stems$/);
  });
}
test("voice filters, saved preset persistence and removal", async ({
  page,
}) => {
  await page.goto("/voice-library?fixture=1");
  await page.getByRole("button", { name: "Gemini", exact: true }).click();
  const search = page.getByLabel("Search voices");
  await search.fill("firm authoritative");
  await page.getByLabel("Voice type", { exact: true }).selectOption("male");
  await expect(page.getByText("No voices match your filters.")).toBeVisible();
  await page.getByLabel("Voice type", { exact: true }).selectOption("female");
  await page
    .getByRole("button", { name: "Save preset for Kore", exact: true })
    .click();
  await page.reload();
  const remove = page.getByRole("button", { name: /Remove Kore/ });
  await remove.click();
  await expect(remove).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByText("Save a voice from the library to use it again."),
  ).toBeVisible();
});
test("speech sample failure stays in the dialog and retry preserves the text", async ({
  page,
}, info) => {
  let loads = 0;
  await page.route("**/demo/preset-voices/kore.mp3", (r) =>
    ++loads === 1 ? r.fulfill({ status: 500 }) : r.fallback(),
  );
  await page.goto("/voice-library?fixture=1");
  await page
    .getByRole("button", { name: "Create speech with Kore" })
    .first()
    .click();
  const dialog = page.getByRole("dialog", { name: "Create speech" });
  await dialog.getByLabel("Text to read").fill("Try this again.");
  const submit = dialog.getByText("Load sample audio");
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("unavailable");
  await expect(dialog.getByLabel("Text to read")).toHaveValue(
    "Try this again.",
  );
  await submit.click();
  await expect(dialog.getByText("Download MP3")).toBeVisible();
  await info.attach("speech", {
    body: await page.screenshot(),
    contentType: "image/png",
  });
  await expect(page).toHaveURL(/voice-library\?fixture=1$/);
});
test("pricing rejects impossible margins, persists overrides and restores them", async ({
  page,
}) => {
  await page.goto("/admin/costs");
  await page.getByLabel("目标毛利率 %").fill("97");
  await expect(
    page.getByRole("alert").filter({ hasText: "支付费率" }),
  ).toBeVisible();
  await expect(page.getByText("保存方案", { exact: true })).toBeDisabled();
  await page.getByLabel("目标毛利率 %").fill("70");
  await page.getByRole("checkbox").check();
  await expect(page.locator("tbody tr").first()).toContainText("$0.15345");
  const credits = page.locator("td input").first();
  await credits.fill("6");
  await page.getByText("保存方案", { exact: true }).click();
  await page.reload();
  await page.getByText("载入方案").click();
  await expect(credits).toHaveValue("6");
  await expect(page.getByRole("checkbox")).toBeChecked();
});

test("saved Spanish preset appears in Dubbing and can be reset", async ({
  page,
}) => {
  await page.goto("/voice-library?fixture=1");
  await page
    .getByRole("combobox", { name: "Language", exact: true })
    .selectOption("es");
  await page
    .getByRole("button", { name: "Save preset for Kore", exact: true })
    .click();
  await page.goto("/?fixture=1");
  await page.getByLabel("Voice", { exact: true }).selectOption("preset");
  await expect(page.locator(".preset-voice-button")).toHaveText("Kore");
  await page.getByRole("button", { name: "Use automatic match" }).click();
  await expect(page.locator(".preset-voice-button")).toHaveText(
    "Choose a voice",
  );
  await page.locator(".preset-voice-button").click();
  const dialog = page.getByRole("dialog", { name: "Choose a preset voice" });
  await dialog
    .getByRole("button", { name: "Use Puck as preset", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".preset-voice-button")).toHaveText("Puck");
});
