"use client";

export type AnalyticsEventName =
  | "article_view"
  | "category_visit"
  | "pinterest_save_click"
  | "pinterest_profile_click"
  | "related_article_click"
  | "newsletter_submit"
  | "affiliate_link_click"
  | "site_search";

export interface AnalyticsPayload {
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { props?: AnalyticsPayload }) => void;
  }
}

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const consent = window.localStorage.getItem("maison_cookie_consent");
    return consent === "accepted";
  } catch {
    return false;
  }
}

export function trackEvent(
  eventName: AnalyticsEventName,
  payload: AnalyticsPayload = {}
) {
  if (typeof window === "undefined") return;

  // Plausible is privacy-first without cookies; GA4 fires when consent is accepted.
  if (typeof window.plausible === "function") {
    window.plausible(eventName, { props: payload });
  }

  if (hasAnalyticsConsent() && typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }
}
