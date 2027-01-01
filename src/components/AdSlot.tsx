"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { hasAdvertisingConsent, subscribeConsent } from "@/lib/consent";
import type { AdSlotConfig, SiteSettings } from "@/lib/cms/types";

interface AdSlotProps {
  slot: keyof AdSlotConfig;
  settings: SiteSettings;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Configurable AdSense container.
 * Renders nothing (no empty boxes or placeholder banners) when AdSense is disabled,
 * the publisher ID is unconfigured or invalid, the placement is off, or
 * the reader has not opted in to advertising cookies. Withdrawing
 * advertising consent in Cookie Settings removes the slot.
 *
 * A placement configured with a numeric string in the CMS adSlots
 * settings renders as a manual ad unit with that data-ad-slot ID;
 * `true` enables the placement without a unit ID (Auto ads). Once
 * rendered, the unit is registered with adsbygoogle exactly once.
 */
export function AdSlot({ slot, settings, className = "" }: AdSlotProps) {
  const advertisingConsented = useSyncExternalStore(
    subscribeConsent,
    () => hasAdvertisingConsent(),
    () => false
  );
  const insRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  const clientId = /^ca-pub-\d{10,20}$/.test(settings.adsenseClientId || "")
    ? settings.adsenseClientId
    : "";
  const slotSetting = settings.adSlots[slot];
  const numericSlotId =
    typeof slotSetting === "string" && /^\d+$/.test(slotSetting.trim())
      ? slotSetting.trim()
      : "";
  const placementEnabled = slotSetting === true || numericSlotId !== "";
  const shouldRender =
    advertisingConsented &&
    settings.adsenseEnabled &&
    clientId !== "" &&
    placementEnabled;

  useEffect(() => {
    if (!shouldRender || pushedRef.current) return;
    // Google marks a filled unit with data-adsbygoogle-status; never
    // push the same <ins> twice (remounts, consent toggles).
    if (insRef.current?.dataset.adsbygoogleStatus) {
      pushedRef.current = true;
      return;
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ad script blocked or not loaded yet; leave the labelled
      // container empty rather than breaking the article.
    }
  }, [shouldRender]);

  if (!shouldRender) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slot}
      className={`my-8 border-y border-[#D2C0A8]/50 py-4 text-center ${className}`}
    >
      <p className="editorial-label mb-2 text-[#7A6350]">Advertisement</p>
      <ins
        ref={insRef}
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={clientId}
        {...(numericSlotId ? { "data-ad-slot": numericSlotId } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
