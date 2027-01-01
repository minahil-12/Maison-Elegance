import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata, EDITORIAL_TEAM_ID, ORGANIZATION_ID, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Authors",
  description: "Meet Nomin, founder and editor of Maison Élégance, and read how every interior design guide is researched, reviewed and approved before publication.",
  path: "/authors",
});

export default function AuthorsPage() {
  const db = readCMSDatabase();
  const author = db.authors[0];
  const articles = getPublishedArticles(db).slice(0, 6);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      "@id": EDITORIAL_TEAM_ID,
      name: author?.name || "Nomin",
      jobTitle: author?.role || "Founder & Editor",
      description: author?.bio,
      url: "https://maisonelegance.art/authors",
      worksFor: { "@id": ORGANIZATION_ID },
      sameAs: [db.siteSettings.pinterestProfileUrl],
    },
  };
  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">The Editorial Desk</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">Authors</h1>
        <section id="nomin" className="mt-10 border-t border-[#D2C0A8] pt-10">
          <p className="editorial-label text-[#7A6350]">{author?.role}</p>
          <h2 className="mt-2 font-headline text-3xl text-[#242220]">{author?.name}</h2>
          <div className="mt-5 space-y-5 text-base leading-[1.85] text-[#49392E]">
            <p>{author?.bio}</p>
            <p>
              Maison Élégance is edited as an independent publication, not a
              retail catalogue. Guides are researched against manufacturer
              guidance, standards bodies, museums and public authorities where
              a measurement, material or safety claim is made, and those
              sources are linked from the article itself. Every guide passes
              editorial review and owner approval before publication, images
              are labelled honestly, and corrections are dated on the page.
              Read the full standard in our{" "}
              <Link href="/editorial-policy" className="underline decoration-[#C2A77D] underline-offset-4">Editorial Policy</Link>,
              or write to the desk at{" "}
              <a href={`mailto:${db.siteSettings.contactEmail}`} className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">{db.siteSettings.contactEmail}</a>{" "}
              or via our{" "}
              <Link href="/contact" className="underline decoration-[#C2A77D] underline-offset-4">contact page</Link>.
            </p>
          </div>
        </section>
        <section className="mt-12 border-t border-[#D2C0A8] pt-10">
          <h2 className="font-headline text-2xl text-[#242220]">Recent guides from the desk</h2>
          <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#49392E]">
            {articles.map((a) => (
              <li key={a.id}>
                <Link href={`/articles/${a.slug}`} className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">{a.title}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-[#49392E]">
            Browse the full archive in <Link href="/articles" className="underline decoration-[#C2A77D] underline-offset-4">All Articles</Link>.
          </p>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
    </div>
  );
}
