import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Affiliate Disclosure",
  description: "Affiliate Disclosure explaining how Maison Élégance labels affiliate recommendations and maintains editorial independence.",
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosurePage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">Transparency</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Affiliate Disclosure
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 1 January 2027
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <p>
            {siteSettings.brandName} is an independent digital interior design
            publication. To support our editorial publishing without charging
            subscription fees, some articles may include clearly labelled
            affiliate links to furniture, lighting, textiles, or home decor
            retailers. Where no affiliate link appears in a guide, nothing
            in that guide earns us a commission.
          </p>
          <p>
            When you click a clearly marked affiliate recommendation and make a
            qualifying purchase, {siteSettings.brandName} may earn a small
            commission at no extra cost to you.
          </p>
          <p>
            Every featured piece or style guide is selected editorially based on
            material quality, aesthetic harmony, and usefulness to our readers.
            Sponsored content or paid placements, if ever accepted, are
            explicitly disclosed at the top of the article.
          </p>
          <p>
            Questions about this disclosure, or about whether a particular
            link earns us a commission, can be sent to{" "}
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              {siteSettings.contactEmail}
            </a>
            , or through our{" "}
            <a
              href="/contact"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              contact page
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
