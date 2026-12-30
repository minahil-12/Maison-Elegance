"use client";

import { openCookieSettings } from "@/lib/consent";

/**
 * Reopens the cookie consent panel so readers can change or withdraw
 * analytics / advertising consent. Used in the footer and on the
 * Cookie Policy page.
 */
export function CookieSettingsButton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={openCookieSettings}
      className={className}
    >
      Cookie Settings
    </button>
  );
}
