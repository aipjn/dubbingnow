import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

test("production UI guard blocks dev fixture controls and stale opening-soon copy", () => {
  const root = process.cwd();
  const workbenchMode = readFileSync(
    path.join(root, "lib/workbench-mode.ts"),
    "utf8",
  );
  assert.match(
    workbenchMode,
    /export const devWorkbenchEnabled\s*=\s*process\.env\.NODE_ENV\s*===\s*"development"/,
  );
  assert.match(workbenchMode, /if \(!devWorkbenchEnabled\) return false;/);

  const workbench = readFileSync(
    path.join(root, "components/dubbing-workbench.tsx"),
    "utf8",
  );
  assert.match(workbench, /\{devWorkbenchEnabled && \(/);

  for (const rel of [
    "app/pricing/page.tsx",
    "app/contact/page.tsx",
    "app/refund-policy/page.tsx",
    "app/privacy/page.tsx",
    "app/terms/page.tsx",
  ]) {
    const content = readFileSync(path.join(root, rel), "utf8");
    assert.doesNotMatch(
      content,
      /opening soon/i,
      `${rel} must not contain stale 'opening soon' copy`,
    );
  }
});
