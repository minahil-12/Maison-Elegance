"use client";

import { useSyncExternalStore } from "react";
import { hasAdvertisingConsent, subscribeConsent } from "@/lib/consent";
import type { AdSlotConfig, SiteSettings } from "@/lib/cms/types";

interface AdSlotProps {
  slot: keyof AdSlotConfig;
  settings: SiteSettings;
  className?: string;
}

/**
 * Configurable AdSense container.
 * Renders nothing (no empty boxes or placeholder banners) when AdSense is disabled,
 * the publisher ID is unconfigured, or the reader has not opted in to
 * advertising cookies. Withdrawing advertising consent in Cookie
 * Settings removes the slot.
 */
export function AdSlot({ slot, settings, className = "" }: AdSlotProps) {
  const advertisingConsented = useSyncExternalStore(
    subscribeConsent,
    () => hasAdvertisingConsent(),
    () => false
  );
  if (
    !advertisingConsented ||
    !settings.adsenseEnabled ||
    !settings.adsenseClientId ||
    !settings.adSlots[slot]
  ) {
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
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={settings.adsenseClientId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
