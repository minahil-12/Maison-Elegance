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
        <p className="editorial-label text-[#7A6350]">Governance</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Terms of Use
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 1 January 2027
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
            All original editorial text, curation, colour palette guides,
            brand assets and images on this site belong to{" "}
            {siteSettings.brandName}. Our interior images are AI-generated
            conceptual visualisations created for this publication and
            labelled as such; they are design studies, not photographs of
            completed homes, and they are not taken from other
            publications or photographers. Some images are delivered from
            a content delivery network operated by WoopSocial, our
            Pinterest scheduling service, which provides hosting and
            delivery only and holds no ownership or other rights in the
            images beyond storing and serving them on our behalf. Readers
            may save images to personal Pinterest boards using the
            built-in Save controls with attribution and links back to the
            source article. Commercial republishing, bulk scraping, or
            presenting our images elsewhere as real homes is prohibited.
            See our Copyright &amp; Image Ownership page at /copyright for
            permissions and concerns.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            3. Third-Party Links
          </h2>
          <p>
            Outbound links to Pinterest or third-party retailers are provided for
            convenience. We are not responsible for the content or practices of
            external websites. Some outbound links may be affiliate links;
            where an affiliate link is shown, it is labelled as such — see
            our Affiliate Disclosure. Where advertising is shown on this
            site, it may be served by third parties such as Google AdSense
            and does not imply our endorsement of the advertiser.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            4. Accuracy & Liability
          </h2>
          <p>
            We work to keep measurements, prices and product details
            accurate and dated, but interiors guidance is general
            information, not professional advice for your specific project.
            Always verify dimensions, building regulations and electrical
            or structural requirements with a qualified professional before
            acting. To the fullest extent permitted by law, Maison
            Élégance is not liable for loss arising from reliance on
            content published here.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            5. Changes & Contact
          </h2>
          <p>
            These terms may be updated as the publication develops; the
            date above shows the current version, and continued use of the
            site accepts the version in force. Questions about these terms
            may be sent to{" "}
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              {siteSettings.contactEmail}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
