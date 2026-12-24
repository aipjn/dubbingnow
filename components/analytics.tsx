"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { chooseAnalytics, consent, publicPage, track } from "@/lib/analytics";
import { updateGoogleAnalytics } from "@/lib/google-analytics";
import styles from "./analytics.module.css";

function subscribe(sync: () => void) {
  window.addEventListener("storage", sync);
  window.addEventListener("analytics-choice", sync);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("analytics-choice", sync);
  };
}
function useChoice() {
  return useSyncExternalStore(subscribe, consent, () => "blocked" as const);
}
function select(next: "yes" | "no") {
  if (chooseAnalytics(next))
    window.dispatchEvent(new Event("analytics-choice"));
}
export function AnalyticsSettings() {
  const choice = useChoice();
  if (choice !== "yes" && choice !== "no") return null;
  return (
    <div className={styles.settings}>
      <button
        type="button"
        onClick={() => select(choice === "yes" ? "no" : "yes")}
      >
        {choice === "yes"
          ? "Turn off usage analytics"
          : "Allow usage analytics"}
      </button>
    </div>
  );
}
export function Analytics() {
  const path = usePathname();
  const choice = useChoice();
  const last = useRef("");
  useEffect(() => {
    const enabled = choice === "yes" && publicPage(path);
    updateGoogleAnalytics(enabled, path, last.current !== path);
    if (!enabled) {
      last.current = "";
      return;
    }
    if (last.current !== path) track("$pageview");
    last.current = path;
  }, [choice, path]);

  if (!publicPage(path) || choice !== "ask") return null;
  return (
    <aside className={styles.notice} aria-label="Optional analytics">
      <p>
        May we use Google Analytics and PostHog to understand visits and improve
        dubbing?{" "}
        <a href="/privacy#analytics">Privacy details</a>
      </p>
      <div>
        <button type="button" onClick={() => select("no")}>
          Decline
        </button>
        <button type="button" onClick={() => select("yes")}>
          Allow analytics
        </button>
      </div>
    </aside>
  );
}
