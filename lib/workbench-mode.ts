import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { languages, seedToolPages, tools } from "./catalog";

export const devWorkbenchEnabled = process.env.NODE_ENV === "development";
export const flowOnly =
  devWorkbenchEnabled && process.env.NEXT_PUBLIC_WORKBENCH_MODE === "flow";
export const liveOnly =
  devWorkbenchEnabled && process.env.NEXT_PUBLIC_WORKBENCH_MODE === "live";
const fixtureParam = "fixture";
const fixtureChanged = "dubbingnow-fixture-changed";
const dubbingPaths = [
  "/",
  "/how-to-dub-a-video",
  ...tools.map(({ slug }) => `/${slug}`),
  ...languages.map(({ slug }) => `/languages/${slug}/dub-video-to-${slug}`),
];
const dubbingToolPaths = new Set(dubbingPaths);
const workbenchPaths = new Set([
  ...dubbingPaths,
  "/voice-library",
  ...seedToolPages.map(({ path }) => path),
]);

export function hasDubbingTool(pathname: string) {
  return dubbingToolPaths.has(pathname);
}

export function workbenchHref(path: string, fixedFixture: boolean) {
  return fixedFixture ? `${path}?${fixtureParam}=1` : path;
}

function subscribeFixture(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(fixtureChanged, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(fixtureChanged, onChange);
  };
}

export function isFixedDubbingFixture() {
  if (!devWorkbenchEnabled) return false;
  return (
    workbenchPaths.has(window.location.pathname) &&
    (flowOnly ||
      (!liveOnly &&
        new URLSearchParams(window.location.search).get(fixtureParam) === "1"))
  );
}

export function useFixedDubbingFixture() {
  const pathname = usePathname();
  const active = useSyncExternalStore(
    subscribeFixture,
    isFixedDubbingFixture,
    () => flowOnly,
  );
  return devWorkbenchEnabled && workbenchPaths.has(pathname) && active;
}

export function setFixedDubbingFixture(enabled: boolean) {
  if (!devWorkbenchEnabled || flowOnly || liveOnly) return;
  const url = new URL(window.location.href);
  if (enabled) url.searchParams.set(fixtureParam, "1");
  else url.searchParams.delete(fixtureParam);
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  window.dispatchEvent(new Event(fixtureChanged));
}
