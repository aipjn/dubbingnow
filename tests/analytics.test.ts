import assert from "node:assert/strict";
import test from "node:test";
import { propertiesFor, track } from "../lib/analytics";

test("analytics only accepts public routes and a dedicated receipt view", () => {
  for (const path of [
    "/admin",
    "/account",
    "/auth/callback",
    "/billing/return",
    "/pricing?checkout_id=private",
    "/unknown",
  ]) {
    assert.equal(propertiesFor("$pageview", path, {}), null);
  }
  assert.ok(
    propertiesFor("payment_confirmation_viewed", "/billing/return", {}),
  );
  assert.ok(
    propertiesFor("$pageview", "/languages/spanish/dub-video-to-spanish", {}),
  );
});

test("analytics drops arbitrary fields and unrecognized values", () => {
  const data = {
    target: "private",
    reason: "private",
    email: "private",
    filename: "private",
  };
  const fields = propertiesFor("job_failed", "/", data);
  assert.equal(fields?.reason, "other");
  assert.doesNotMatch(JSON.stringify(fields), /private/);
  assert.equal(
    propertiesFor("job_failed", "/", { reason: "VOICE_REFERENCE_REQUIRED" })
      ?.reason,
    "VOICE_REFERENCE_REQUIRED",
  );
  assert.equal(
    propertiesFor("dubbing_started", "/", { target: "es" })?.target,
    "es",
  );
});

test("unavailable storage and server rendering never block dubbing", () => {
  assert.doesNotThrow(() => track("job_created"));
});
