import { languages, tools } from "./catalog";
import type { PaidPlanId, VoiceMode } from "./api/types";

const token = process.env.NEXT_PUBLIC_POSTHOG_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
export const analyticsEnabled = Boolean(
  token?.startsWith("phc_") &&
  (host === "https://us.i.posthog.com" || host === "https://eu.i.posthog.com"),
);
export const googleAnalyticsHost = "dubbingnow.com";
const preference = "dn.analytics.v2";
const session = "dn.analytics.session";
const pages = new Set([
  "/",
  "/pricing",
  "/languages",
  "/blog",
  "/blog/preparing-a-video-for-dubbing",
  "/how-to-dub-a-video",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/refund-policy",
  ...tools.map(({ slug }) => "/" + slug),
  ...languages.map(
    ({ slug }) => "/languages/" + slug + "/dub-video-to-" + slug,
  ),
]);
export function publicPage(path: string) {
  return pages.has(path);
}
export function consent() {
  try {
    if (
      (!analyticsEnabled && location.hostname !== googleAnalyticsHost) ||
      navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return "blocked";
    const value = localStorage.getItem(preference);
    if (value === null && localStorage.getItem("dn.analytics.v1") === "no")
      return "no";
    return value === "yes" || value === "no" ? value : "ask";
  } catch {
    return "blocked";
  }
}
export function chooseAnalytics(value: "yes" | "no") {
  try {
    localStorage.setItem(preference, value);
    if (value === "no") sessionStorage.removeItem(session);
  } catch {
    return false;
  }
  return true;
}

type Event =
  | "$pageview"
  | "start_dubbing_clicked"
  | "recording_selected"
  | "recording_rejected"
  | "dubbing_started"
  | "upload_completed"
  | "job_created"
  | "job_completed"
  | "job_failed"
  | "dubbing_interrupted"
  | "download_clicked"
  | "plan_clicked"
  | "checkout_started"
  | "checkout_redirected"
  | "checkout_failed"
  | "payment_confirmation_viewed";
type Fields = {
  media?: "audio" | "video";
  voice?: VoiceMode;
  target?: string;
  plan?: PaidPlanId | "free";
  reason?: string;
};
const reasons = new Set([
  "INSUFFICIENT_CREDITS",
  "TRIAL_LIMIT_EXCEEDED",
  "HUMAN_VERIFICATION_REQUIRED",
  "HUMAN_VERIFICATION_FAILED",
  "VOICE_REFERENCE_REQUIRED",
  "UNSUPPORTED_MEDIA",
  "FILE_TOO_LARGE",
  "PROCESSING_FAILED",
  "NETWORK_ERROR",
  "SERVICE_UNAVAILABLE",
  "RATE_LIMITED",
  "UPLOAD_INCOMPLETE",
  "UPLOAD_EXPIRED",
]);

// Never forward DOM text, query strings, error messages, or arbitrary properties.
export function propertiesFor(event: Event, path: string, fields: Fields) {
  if (
    event === "payment_confirmation_viewed"
      ? path !== "/billing/return"
      : !publicPage(path)
  )
    return null;
  return {
    $pathname: path,
    $process_person_profile: false,
    $geoip_disable: true,
    media:
      fields.media === "audio" || fields.media === "video"
        ? fields.media
        : undefined,
    voice:
      fields.voice === "clone" || fields.voice === "preset"
        ? fields.voice
        : undefined,
    target: languages.find((l) => l.code === fields.target)?.code,
    plan: ["starter_pack", "creator", "studio", "free"].find(
      (p) => p === fields.plan,
    ),
    reason: fields.reason
      ? reasons.has(fields.reason)
        ? fields.reason
        : "other"
      : undefined,
  };
}

export function track(event: Event, fields: Fields = {}) {
  try {
    if (!analyticsEnabled || consent() !== "yes") return;
    const properties = propertiesFor(event, location.pathname, fields);
    if (!properties) return;
    let id = sessionStorage.getItem(session);
    if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
      id = crypto.randomUUID();
      sessionStorage.setItem(session, id);
    }
    void fetch(host + "/i/v0/e/", {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: token,
        event,
        distinct_id: id,
        properties,
      }),
    }).catch(() => {});
  } catch {
    /* Storage or analytics failures must not block the workbench. */
  }
}
