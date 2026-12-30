/**
 * Granular cookie consent.
 *
 * Stored in localStorage under `maison_cookie_consent` as JSON:
 *   { version, analytics, advertising, updatedAt }
 * Analytics (GA4 / Plausible) and advertising (Google AdSense) are
 * separate opt-ins: neither script loads unless its own flag is true.
 * A choice expires after 180 days, after which the banner asks again
 * and both script types stay off until a fresh choice is made.
 * Legacy values ("accepted" / "declined" from the old all-or-nothing
 * banner) are deliberately NOT honoured: that banner never disclosed
 * advertising, so it cannot count as informed consent for either
 * purpose. Readers with a legacy value are asked again.
 */
export const CONSENT_STORAGE_KEY = "maison_cookie_consent";
export const CONSENT_VERSION = 2;
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;
export const CONSENT_CHANGE_EVENT = "maison-consent-change";
export const COOKIE_SETTINGS_OPEN_EVENT = "maison-cookie-settings-open";

export interface ConsentChoice {
  version: number;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
}

export function parseConsent(raw: string | null): ConsentChoice | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentChoice>;
    if (
      parsed.version !== CONSENT_VERSION ||
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.advertising !== "boolean" ||
      typeof parsed.updatedAt !== "string"
    ) {
      return null;
    }
    const updated = new Date(parsed.updatedAt).getTime();
    if (!Number.isFinite(updated) || Date.now() - updated > CONSENT_MAX_AGE_MS) {
      return null;
    }
    return parsed as ConsentChoice;
  } catch {
    return null;
  }
}

export function readConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    return parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean, advertising: boolean): void {
  const choice: ConsentChoice = {
    version: CONSENT_VERSION,
    analytics,
    advertising,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(choice));
  } catch {
    // Storage unavailable (private browsing): scripts stay off.
  }
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

export function hasAnalyticsConsent(): boolean {
  return readConsent()?.analytics === true;
}

export function hasAdvertisingConsent(): boolean {
  return readConsent()?.advertising === true;
}

export function subscribeConsent(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
  };
}

/** Reopen the consent banner (footer / Cookie Policy "Cookie Settings"). */
export function openCookieSettings(): void {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_OPEN_EVENT));
}
