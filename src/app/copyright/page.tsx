import type { Metadata } from "next";
import Link from "next/link";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Copyright & Image Ownership",
  description:
    "Who owns Maison Élégance text and AI-generated interior images, how images are hosted, and how to request permission or report a concern.",
  path: "/copyright",
});

export default function CopyrightPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">Governance</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Copyright &amp; Image Ownership
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 1 January 2027
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <h2 className="font-headline text-2xl text-[#242220]">
            Our Images Are AI-Generated Design Studies
          </h2>
          <p>
            The interior images published on {siteSettings.brandName} are
            AI-generated conceptual visualisations created for this
            publication. They are design studies made to illustrate the
            ideas in our guides — not photographs of completed homes, and
            not images taken from other publications, designers or
            photographers. Every such image is labelled
            &ldquo;AI-generated conceptual visualisation&rdquo; where it
            appears on the site.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            Ownership
          </h2>
          <p>
            © 2026–2027 {siteSettings.copyrightName}. The editorial text,
            guides, curation, colour palette material and brand assets on
            this site are original to {siteSettings.brandName}. For the
            AI-generated conceptual images created for this publication, we
            claim whatever rights the law recognises in their selection,
            curation and presentation here, and no wider ownership than
            that. Please do not copy or republish our material
            commercially, sell it, or present the images elsewhere as
            photographs of real homes without our written permission.
          </p>
          <p>
            Readers are welcome to save our images to personal Pinterest
            boards using the built-in Save controls, with the link back to
            the source article intact. That personal saving is the only
            reuse we grant without asking first.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            How Our Images Are Hosted
          </h2>
          <p>
            Some of our images are delivered from a content delivery
            network operated by WoopSocial (cdn.woopsocial.com), the
            scheduling service we use for Pinterest. WoopSocial provides
            hosting and delivery only: it does not own our images, did not
            create them, and holds no rights in them beyond storing and
            serving the files on our behalf. Other images are served
            directly from this website. In both cases the images are
            published here under the terms described above.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            Permissions &amp; Concerns
          </h2>
          <p>
            For permission to reuse text or images, or if you believe
            anything on this site infringes your rights, please write to{" "}
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              {siteSettings.contactEmail}
            </a>{" "}
            with the page address and details
            of your concern, and we will review it promptly. See also our{" "}
            <Link
              href="/terms-of-use"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Terms of Use
            </Link>{" "}
            and{" "}
            <Link
              href="/editorial-policy"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Editorial Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
