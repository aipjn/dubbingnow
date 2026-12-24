import { googleAnalyticsHost } from "./analytics";

const measurementId = "G-K7FE8VERV0";
const disableKey = `ga-disable-${measurementId}` as const;
let initialized = false;

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  [disableKey]?: boolean;
};

export function updateGoogleAnalytics(
  enabled: boolean,
  path: string,
  pageChanged: boolean,
) {
  if (location.hostname !== googleAnalyticsHost) return;

  const browser: AnalyticsWindow = window;
  browser[disableKey] = !enabled;
  if (!enabled || !pageChanged) return;

  const pageLocation = location.origin + path;
  let pageReferrer = "";
  try {
    if (document.referrer) pageReferrer = new URL(document.referrer).origin;
  } catch {
    // Ignore malformed referrers.
  }

  browser.dataLayer ??= [];
  function gtag(..._command: unknown[]) {
    browser.dataLayer?.push(arguments);
  }

  if (!initialized) {
    initialized = true;
    gtag("js", new Date());
    gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: pageLocation,
      page_referrer: pageReferrer,
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);
  }

  gtag("event", "page_view", {
    send_to: measurementId,
    page_location: pageLocation,
    page_referrer: pageReferrer,
  });
}
