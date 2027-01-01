"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import {
  hasAdvertisingConsent,
  hasAnalyticsConsent,
  subscribeConsent,
} from "@/lib/consent";
import type { SiteSettings } from "@/lib/cms/types";

/**
 * Third-party scripts, each gated on its own consent purpose:
 * analytics consent controls GA4/Plausible, advertising consent
 * controls the Google AdSense script. Withdrawing a purpose in
 * Cookie Settings unmounts its script and it will not load on
 * later visits.
 */
export function AnalyticsScripts({ settings }: { settings: SiteSettings }) {
  const ga4Id: string = /^G-[A-Z0-9]+$/i.test(settings.ga4MeasurementId || "")
    ? settings.ga4MeasurementId
    : "";
  const adsenseClientId: string = /^ca-pub-\d{10,20}$/.test(
    settings.adsenseClientId || ""
  )
    ? settings.adsenseClientId
    : "";
  const analyticsConsented = useSyncExternalStore(
    subscribeConsent,
    () => hasAnalyticsConsent(),
    () => false
  );
  const advertisingConsented = useSyncExternalStore(
    subscribeConsent,
    () => hasAdvertisingConsent(),
    () => false
  );

  return (
    <>
      {analyticsConsented && settings.plausibleDomain && (
        <Script
          defer
          data-domain={settings.plausibleDomain}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      )}

      {analyticsConsented && ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4Id}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {advertisingConsented && settings.adsenseEnabled && adsenseClientId && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
    </>
  );
}
