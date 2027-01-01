"use client";

import { hasAnalyticsConsent } from "./consent";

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

export { hasAnalyticsConsent } from "./consent";

export function trackEvent(
  eventName: AnalyticsEventName,
  payload: AnalyticsPayload = {}
) {
  if (typeof window === "undefined") return;

  // Both fire only after the reader opts in to analytics cookies.
  if (!hasAnalyticsConsent()) return;

  if (typeof window.plausible === "function") {
    window.plausible(eventName, { props: payload });
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }
}
