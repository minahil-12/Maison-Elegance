"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { hasAnalyticsConsent } from "@/lib/analytics";
import type { SiteSettings } from "@/lib/cms/types";

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("maison-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("maison-consent-change", callback);
  };
}

export function AnalyticsScripts({ settings }: { settings: SiteSettings }) {
  const ga4Id: string = /^G-[A-Z0-9]+$/i.test(settings.ga4MeasurementId || "")
    ? settings.ga4MeasurementId
    : "";
  const consented = useSyncExternalStore(
    subscribeConsent,
    () => hasAnalyticsConsent(),
    () => false
  );

  return (
    <>
      {settings.plausibleDomain && (
        <Script
          defer
          data-domain={settings.plausibleDomain}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      )}

      {consented && ga4Id && (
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

      {consented && settings.adsenseEnabled && settings.adsenseClientId && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${settings.adsenseClientId}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
    </>
  );
}
