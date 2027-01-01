import type { Metadata } from "next";
import Link from "next/link";
import { readCMSDatabase } from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { PinterestIcon } from "@/components/PinterestIcon";
import {
  buildStaticPageMetadata,
  EDITORIAL_TEAM_ID,
  ORGANIZATION_ID,
  serializeJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "About Us",
  description: "Maison Élégance is an independent interior design inspiration and home decor publication dedicated to timeless interiors and attainable elegance.",
  path: "/about",
});

export default function AboutPage() {
  const db = readCMSDatabase();
  const { siteSettings } = db;
  const author = db.authors[0];
  // Same Person entity as /authors and every article byline.
  const editorialTeamJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": EDITORIAL_TEAM_ID,
    name: author?.name || "Maison Élégance Editorial",
    ...(author?.role ? { jobTitle: author.role } : {}),
    description: author?.bio,
    url: "https://maisonelegance.art/authors",
    worksFor: { "@id": ORGANIZATION_ID },
    sameAs: [siteSettings.pinterestProfileUrl],
  };

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#D2C0A8] pb-10 text-center">
          <p className="editorial-label text-[#7A6350]">The Publication</p>
          <h1 className="mt-3 font-headline text-4xl text-[#242220] sm:text-5xl">
            About Maison Élégance
          </h1>
          <p className="mx-auto mt-4 max-w-2xl font-editorial text-xl text-[#49392E]/90 italic sm:text-2xl">
            {siteSettings.tagline}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EditorialImage
              imageUrl="/images/editorial/quiet-luxury-neutral-living-room.jpg"
              alt="Quiet luxury neutral living room editorial study"
              sourceType="conceptual_ai"
              destinationPath="/about"
              aspectClass="aspect-[2/3]"
              showCaption
              caption="Conceptual interior study in limewash plaster, linen, and travertine."
            />
          </div>
          <div className="space-y-6 text-base leading-[1.85] text-[#49392E] lg:col-span-7">
            <h2 className="font-headline text-3xl text-[#242220]">
              An Independent Interior Design & Decor Publication
            </h2>
            <p>
              Maison Élégance is an independent digital publication devoted to
              quiet luxury interiors, architectural proportion, natural stone
              and timber palettes, and attainable home styling. Rather than
              chasing fleeting decor micro-trends, our editorial guides examine
              the foundational choices—lighting warmth, drapery scale, stone
              finishes, and cohesive colour palettes—that make a house feel
              calm and enduring.
            </p>
            <p>
              We are strictly an editorial magazine and inspiration resource,
              not an architectural firm or retail storefront. Whether a reader is
              planning a formal dining room around honed marble or elevating an
              everyday apartment through thoughtful textile swaps, our goal is
              to offer clear, practical visual references.
            </p>
            <p>
              Explore our curated design boards on{" "}
              <a
                href={siteSettings.pinterestProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                Pinterest ({siteSettings.pinterestHandle})
              </a>{" "}
              or read our{" "}
              <Link
                href="/editorial-policy"
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                Editorial Policy
              </Link>{" "}
              to learn how our visual studies and articles are prepared.
            </p>

            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href="/articles/10-breathtaking-luxury-dining-room-ideas"
                className="border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
              >
                Read Flagship Guide
              </Link>
              <a
                href={siteSettings.pinterestProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#D2C0A8] px-6 py-3 text-[11px] tracking-[0.16em] text-[#49392E] uppercase hover:border-[#49392E]"
              >
                <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
                <span>Pinterest Profile</span>
              </a>
            </div>
          </div>
        </div>

        {/* Editorial team: the byline destination for every article.
            Deliberately a team, not an invented person. */}
        <section
          id="editorial-team"
          aria-labelledby="editorial-team-heading"
          className="mx-auto mt-16 max-w-3xl scroll-mt-32 border-t border-[#D2C0A8] pt-12"
        >
          <p className="editorial-label text-[#7A6350]">
            {author?.role || "Architecture & Interiors Desk"}
          </p>
          <h2
            id="editorial-team-heading"
            className="mt-2 font-headline text-3xl text-[#242220]"
          >
            {author?.name || "Maison Élégance Editorial"}
          </h2>
          <div className="mt-5 space-y-5 text-base leading-[1.85] text-[#49392E]">
            <p>{author?.bio}</p>
            <p>
              Every guide is researched against manufacturer guidance,
              standards bodies, museums and public authorities where a
              measurement, material or safety claim is made, and those
              sources are linked from the article itself. Drafts pass
              through editorial review and owner approval before
              publication, and corrections are dated on the page.
            </p>
            <p>
              Our imagery is labelled honestly: the interior images are
              AI-generated conceptual visualisations created for this
              publication, identified as &ldquo;AI-generated conceptual
              visualisation&rdquo; on the image itself. They are design
              studies, not photographs of completed real-world
              residences, and not images taken from other publications or
              photographers. Read our{" "}
              <Link
                href="/editorial-policy"
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                Editorial Policy
              </Link>{" "}
              for the full standard, or write to the desk at{" "}
              <a
                href={`mailto:${siteSettings.contactEmail}`}
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                {siteSettings.contactEmail}
              </a>{" "}
              or via our{" "}
              <Link
                href="/contact"
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                contact page
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(editorialTeamJsonLd),
        }}
      />
    </div>
  );
}
