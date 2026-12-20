import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultBillingPolicy } from "../lib/billing/policy";
import { dubbingPreflight } from "../lib/dubbing-preflight";

const input: Parameters<typeof dubbingPreflight>[0] = {
  checkedFile: {
    file: new File(["stub"], "example.mp4"),
    contentType: "video/mp4",
    durationSeconds: 16.4,
    audioDurationSeconds: 12,
  },
  quota: {
    kind: "user",
    availableCredits: 3,
    reservedCredits: 0,
    trial: null,
    maxDurationSeconds: 300,
    maxFileBytes: 100000000,
    voiceTier: "standard",
  },
  capabilities: {
    languages: [],
    acceptedContentTypes: ["audio/mp4", "audio/wav"],
    maxFileBytes: 100000000,
  },
  policy: defaultBillingPolicy,
  cloning: true,
  separateSource: false,
};

test("clone preflight checks usable speech track length independently of the video timeline", () => {
  const checkedFile = { ...input.checkedFile!, audioDurationSeconds: 8 };
  assert.match(
    dubbingPreflight({ ...input, checkedFile }).error,
    /less than 10 seconds/,
  );
  assert.equal(
    dubbingPreflight({ ...input, checkedFile, cloning: false }).error,
    "",
  );
});

test("video credit preflight includes the whole timeline even when separating audio", () => {
  const result = dubbingPreflight({
    ...input,
    separateSource: true,
    quota: { ...input.quota!, availableCredits: 2 },
  });
  assert.equal(result.estimatedCredits, 3);
  assert.match(result.error, /at least 3 credits/);
  assert.equal(dubbingPreflight(input).error, "");
});

test("AAC passthrough is allowed for normal dubbing, but cannot replace decoding for separation", () => {
  const checkedFile = { ...input.checkedFile!, requiresAacCopy: true };
  assert.equal(dubbingPreflight({ ...input, checkedFile }).error, "");
  assert.match(
    dubbingPreflight({ ...input, checkedFile, separateSource: true }).error,
    /decode/,
  );
});
