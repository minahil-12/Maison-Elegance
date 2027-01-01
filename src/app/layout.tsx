import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import {
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { SITE_BASE_URL } from "@/lib/pinterest";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8F5EE",
};

export async function generateMetadata(): Promise<Metadata> {
  const { siteSettings } = readCMSDatabase();

  const otherMeta: Record<string, string> = {};
  if (siteSettings.pinterestDomainVerification) {
    otherMeta["p:domain_verify"] = siteSettings.pinterestDomainVerification;
  }
  // Site-ownership verification for AdSense, emitted only once a
  // valid ca-pub publisher ID is configured (validated in the CMS
  // store when env/settings are merged).
  if (siteSettings.adsenseClientId) {
    otherMeta["google-adsense-account"] = siteSettings.adsenseClientId;
  }

  return {
    metadataBase: new URL(SITE_BASE_URL),
    manifest: "/manifest.webmanifest",
    title: {
      default: `${siteSettings.brandName} | ${siteSettings.tagline}`,
      template: `%s | ${siteSettings.brandName}`,
    },
    description: siteSettings.description,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_BASE_URL,
      siteName: siteSettings.brandName,
      title: `${siteSettings.brandName} — ${siteSettings.tagline}`,
      description: siteSettings.description,
      images: [
        {
          url: "/images/editorial/hero-luxury-mansion-salon.jpg",
          width: 1344,
          height: 756,
          alt: "Maison Élégance sunlit luxury salon interior",
        },
        {
          url: "/images/brand/maison-elegance-logo.jpg",
          width: 1024,
          height: 1024,
          alt: "Maison Élégance Official Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteSettings.brandName} — ${siteSettings.tagline}`,
      description: siteSettings.description,
      images: [
        "/images/editorial/hero-luxury-mansion-salon.jpg",
        "/images/brand/maison-elegance-logo.jpg",
      ],
    },
    verification: {
      google: siteSettings.googleSiteVerification || undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    other: otherMeta,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const db = readCMSDatabase();
  const { siteSettings } = db;
  // Populated, indexable categories only: nav/footer are generated
  // from CMS data so a new hub is linked sitewide the day it
  // publishes, and empty noindex categories stay unlinked.
  const publishedCategorySlugs = new Set(
    getPublishedArticles(db).map((a) => a.categorySlug)
  );
  const navCategories = db.categories
    .filter((c) => c.indexable && publishedCategorySlugs.has(c.slug))
    .map((c) => ({
      slug: c.slug,
      label: c.shortLabel || c.name,
      navGroup: c.navGroup,
    }));
  const siteGraphJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(siteSettings),
      buildWebSiteJsonLd(siteSettings),
    ],
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${dmSans.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#F8F5EE] text-[#49392E] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#49392E] focus:px-4 focus:py-2 focus:text-xs focus:text-[#F8F5EE]"
        >
          Skip to content
        </a>

        <SiteHeader settings={siteSettings} categories={navCategories} />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <SiteFooter settings={siteSettings} categories={navCategories} />
        <CookieConsentBanner />
        <AnalyticsScripts settings={siteSettings} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteGraphJsonLd) }}
        />
      </body>
    </html>
  );
}
