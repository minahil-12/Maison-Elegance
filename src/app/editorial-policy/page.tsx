import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Editorial Policy",
  description:
    "Our Editorial Policy explains how Maison Élégance researches, writes, illustrates and reviews luxury interior design articles, and how corrections are handled.",
  path: "/editorial-policy",
});

export default function EditorialPolicyPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">Standards</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Editorial Policy
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 27 December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <h2 className="font-headline text-2xl text-[#242220]">
            1. Editorial Craft & Review Workflow
          </h2>
          <p>
            Every feature published on {siteSettings.brandName} progresses
            through a structured Draft → Editorial Review → Owner Approval
            workflow inside our content management system. Articles are checked
            for architectural plausibility, accurate material terminology, and
            practical guidance before publication.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            2. Photography & Conceptual Visualisations
          </h2>
          <p>
            We publish only original photography supplied by the publication,
            properly licensed imagery, or clearly identified conceptual interior
            visualisations created specifically for design inspiration. Where
            images are conceptual visualisations rather than completed
            real-world residences, they are labelled accurately in their
            captions and metadata.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            3. Sources & Citations
          </h2>
          <p>
            Where a guide makes a measurement, material, lighting or safety
            claim, we check it against a primary source — a manufacturer,
            standards body, museum, university or public authority — and
            link that source from the article. External links are editorial
            citations, not endorsements, and are never paid placements
            unless clearly labelled as affiliate recommendations.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            4. Digital & AI Assistance
          </h2>
          <p>
            We use digital tools, including AI assistance, in research,
            drafting and the creation of labelled conceptual interior
            visualisations. Nothing is published on the strength of a tool
            alone: every article is editorially reviewed and owner-approved
            before it appears, and the editorial team — not a tool — is
            accountable for what we publish.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            5. Corrections & Updates
          </h2>
          <p>
            Published guides carry both initial publication dates and last
            updated timestamps. To suggest a correction or update, please write
            to {siteSettings.contactEmail}.
          </p>
        </div>
      </div>
    </div>
  );
}
