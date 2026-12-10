"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

function subscribeBanner(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("maison-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("maison-consent-change", callback);
  };
}

function getBannerSnapshot(): boolean {
  try {
    return !window.localStorage.getItem("maison_cookie_consent");
  } catch {
    return false;
  }
}

export function CookieConsentBanner() {
  const visible = useSyncExternalStore(
    subscribeBanner,
    getBannerSnapshot,
    () => false
  );

  function respond(choice: "accepted" | "declined") {
    try {
      window.localStorage.setItem("maison_cookie_consent", choice);
      window.dispatchEvent(new Event("maison-consent-change"));
    } catch {
      // Ignore storage access errors in private browsing
    }
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#C2A77D]/60 bg-[#F8F5EE]/97 px-4 py-4 shadow-sm backdrop-blur-xs sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="max-w-2xl text-xs leading-relaxed text-[#49392E]">
          Maison Élégance uses essential cookies and optional analytics to
          understand how readers explore our interiors. Manage your preference
          below or read our{" "}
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
          .
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => respond("declined")}
            className="border border-[#D2C0A8] bg-transparent px-4 py-2 text-[11px] tracking-[0.16em] text-[#49392E] uppercase transition-colors hover:border-[#49392E]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => respond("accepted")}
            className="border border-[#49392E] bg-[#49392E] px-4 py-2 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
