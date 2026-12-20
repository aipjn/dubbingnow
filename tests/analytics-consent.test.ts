import test from "node:test";
import assert from "node:assert/strict";

test("PostHog needs opt-in, ignores sensitive URLs and stops on withdrawal", async (t) => {
  process.env.NEXT_PUBLIC_POSTHOG_TOKEN = "phc_" + "test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://eu.i.posthog.com";
  const storage = () => {
    const values = new Map<string, string>();
    return {
      getItem: (k: string) => values.get(k) ?? null,
      setItem: (k: string, v: string) => values.set(k, v),
      removeItem: (k: string) => values.delete(k),
    };
  };
  const browser = { doNotTrack: "0", globalPrivacyControl: false };
  const url = {
    pathname: "/pricing",
    search: "?email=private",
    hash: "#private",
  };
  for (const [key, value] of Object.entries({
    localStorage: storage(),
    sessionStorage: storage(),
    navigator: browser,
    location: url,
  })) {
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  const calls: RequestInit[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (endpoint: string, options: RequestInit) => {
      calls.push({ ...options, body: endpoint + String(options.body) });
      throw new Error("offline");
    },
  );
  const { track, chooseAnalytics, consent } = await import("../lib/analytics");
  assert.equal(consent(), "ask");
  track("$pageview");
  chooseAnalytics("no");
  track("$pageview");
  assert.equal(Number(calls.length), 0);
  chooseAnalytics("yes");
  track("checkout_started", { plan: "creator" });
  assert.equal(Number(calls.length), 1);
  assert.equal(calls[0].credentials, "omit");
  assert.equal(calls[0].referrerPolicy, "no-referrer");
  assert.match(
    String(calls[0].body),
    /^https:\/\/eu\.i\.posthog\.com\/i\/v0\/e\/.*creator/,
  );
  assert.doesNotMatch(String(calls[0].body), /private/);
  browser.globalPrivacyControl = true;
  track("$pageview");
  browser.globalPrivacyControl = false;
  browser.doNotTrack = "1";
  track("$pageview");
  browser.doNotTrack = "0";
  chooseAnalytics("no");
  track("checkout_redirected");
  assert.equal(Number(calls.length), 1);
  assert.equal(sessionStorage.getItem("dn.analytics.session"), null);
});
