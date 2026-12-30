"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  COOKIE_SETTINGS_OPEN_EVENT,
  readConsent,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent";

function hasValidChoice(): boolean {
  return readConsent() !== null;
}

export function CookieConsentBanner() {
  const hasChoice = useSyncExternalStore(
    subscribeConsent,
    hasValidChoice,
    () => true
  );
  const [reopened, setReopened] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);

  // Footer / Cookie Policy "Cookie Settings" control reopens this
  // panel with the current choices pre-filled, so consent can be
  // changed or withdrawn at any time.
  useEffect(() => {
    function onOpen() {
      const current = readConsent();
      setAnalytics(current?.analytics ?? false);
      setAdvertising(current?.advertising ?? false);
      setReopened(true);
    }
    window.addEventListener(COOKIE_SETTINGS_OPEN_EVENT, onOpen);
    return () =>
      window.removeEventListener(COOKIE_SETTINGS_OPEN_EVENT, onOpen);
  }, []);

  if (hasChoice && !reopened) return null;

  function respond(nextAnalytics: boolean, nextAdvertising: boolean) {
    saveConsent(nextAnalytics, nextAdvertising);
    setReopened(false);
  }

  const buttonClass =
    "border border-[#49392E] bg-transparent px-4 py-2 text-[11px] tracking-[0.16em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]";

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#C2A77D]/60 bg-[#F8F5EE]/97 px-4 py-4 shadow-sm backdrop-blur-xs sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="text-xs leading-relaxed text-[#49392E]">
            Maison Élégance uses essential storage to run the site. With
            your permission we also use <strong>analytics</strong> cookies
            (Google Analytics) to understand how readers explore our
            interiors, and <strong>advertising</strong> cookies (Google
            AdSense and its partners) to serve and measure ads, including
            personalised ads based on your visits to this and other sites.
            Analytics and advertising are separate choices below; neither
            loads unless you switch it on. Read our{" "}
            <Link
              href="/cookie-policy"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy-policy"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Privacy Policy
            </Link>
            . You can change or withdraw your choice at any time via
            &ldquo;Cookie Settings&rdquo; in the footer.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#49392E]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="h-4 w-4 accent-[#49392E]"
              />
              Analytics cookies
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={advertising}
                onChange={(e) => setAdvertising(e.target.checked)}
                className="h-4 w-4 accent-[#49392E]"
              />
              Advertising cookies
            </label>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => respond(false, false)}
            className={buttonClass}
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => respond(analytics, advertising)}
            className={buttonClass}
          >
            Save Preferences
          </button>
          <button
            type="button"
            onClick={() => respond(true, true)}
            className={buttonClass}
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
