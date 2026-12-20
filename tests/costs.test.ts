import test from "node:test";
import assert from "node:assert/strict";
import { quote, defaults } from "../lib/billing/costs";
import { seedAudioModels } from "../server/providers/seed-audio";
function near(a: number, b: number) {
  assert.ok(Math.abs(a - b) < 1e-10, `${a} != ${b}`);
}
test("combined analysis and segmented synthesis count usage only once", () => {
  const clone = quote("clone", defaults);
  near(clone.api, 0.01845);
  near(quote("preset", defaults).api, clone.api);
  near(quote("lite", defaults).api, 0.01195);
  near(quote("hd", defaults).api, 0.015325);
  assert.equal(clone.baseline, 10);
  assert.equal(quote("hd", defaults).baseline, 20);
  assert.deepEqual(
    quote("clone", { ...defaults, seconds: 121 }).lines.map((l) => l.calls),
    [2, 21],
  );
  near(quote("clone", { ...defaults, fishRate: 0 }).api, 0.00495);
});
test("Seed prices count output tracks, with no extra generation for local remix", () => {
  for (const id of ["separation", "translation", "voiceover"] as const)
    assert.equal(quote(id, defaults).lines[0].model, seedAudioModels[id]);
  near(quote("remove", defaults, true).api, 0.135);
  near(quote("separation", { ...defaults, seconds: 20 }).api, 0.045);
  near(quote("translation", defaults, true).api, 0.54);
  near(quote("voiceover", defaults).api, 0.81);
  near(quote("clone", defaults, true).api, 0.15345);
  assert.equal(quote("preview", defaults, true).suggested, 0);
});
test("target credits cover payment fees and overhead, manual offers stay independent", () => {
  const q = quote("translation", defaults);
  near(q.target, 2);
  assert.equal(q.suggested, 22);
  assert.ok(q.margin! >= 70);
  const custom = quote(
    "translation",
    { ...defaults, overhead: 0.01 },
    false,
    0,
  );
  near(custom.profit, -0.55);
  assert.equal(custom.margin, null);
  assert.equal(quote("translation", { ...defaults, price: 20 }).suggested, 20);
});
test("invalid quotes cannot silently become free", () => {
  for (const invalid of [
    { price: 0 },
    { margin: 97 },
    { fishRate: NaN },
    { tracks: 7 },
    { seconds: 0 },
    { pack: 0 },
  ])
    assert.throws(() => quote("clone", { ...defaults, ...invalid }));
  assert.throws(() => quote("lite", defaults, false, 1.1));
});
test("library TTS has only one synthesis call, even when dubbing separation is selected", () => {
  const fish = quote("fishSpeech", defaults, true),
    google = quote("googleSpeech", defaults, true);
  near(fish.api, 0.0135);
  near(google.api, 0.007);
  for (const q of [fish, google])
    assert.deepEqual(
      q.lines.map((l) => l.calls),
      [1],
    );
});
