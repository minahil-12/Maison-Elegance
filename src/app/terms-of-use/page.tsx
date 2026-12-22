import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Terms of Use",
  description:
    "Read the Maison Élégance Terms of Use governing our editorial content, images, intellectual property, affiliate links and reader conduct on this website.",
  path: "/terms-of-use",
});

export default function TermsOfUsePage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#947B69]">Governance</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Terms of Use
        </h1>
        <p className="mt-3 text-xs text-[#947B69]">
          Draft for Owner Review · Last updated December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <h2 className="font-headline text-2xl text-[#242220]">
            1. Editorial Purpose
          </h2>
          <p>
            Content published on {siteSettings.brandName} is provided for
            informational and interior design inspiration purposes only. It does
            not constitute structural engineering, architectural, electrical, or
            contracting advice.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            2. Intellectual Property
          </h2>
          <p>
            All original editorial text, curation, colour palette guides, and
            brand assets remain the property of {siteSettings.brandName} or
            their respective licensors. Readers may save images to personal
            Pinterest boards using the built-in Save controls with attribution
            and links back to the source article. Commercial republishing or
            bulk scraping is prohibited.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            3. Third-Party Links
          </h2>
          <p>
            Outbound links to Pinterest or third-party retailers are provided for
            convenience. We are not responsible for the content or practices of
            external websites.
          </p>
        </div>
      </div>
    </div>
  );
}
