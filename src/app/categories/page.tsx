import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getPublishedArticles,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Interior Design Categories",
  description:
    "Explore Maison Élégance by room and theme: living rooms, bedrooms, kitchens, bathrooms, lighting, colour palettes, natural materials and more.",
  path: "/categories",
});

export default function CategoriesIndexPage() {
  const db = readCMSDatabase();
  const published = getPublishedArticles(db);
  const populatedSlugs = new Set(published.map((a) => a.categorySlug));
  // Populated, indexable hubs only — empty categories stay noindex
  // and unlinked until their first article publishes.
  const categories = db.categories.filter(
    (c) => c.indexable && populatedSlugs.has(c.slug)
  );

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="editorial-label text-[#7A6350]">Browse by Room &amp; Theme</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220] sm:text-5xl">
          Interior Design Categories
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#49392E]">
          Start with the room you are decorating, or follow a theme —
          colour, materials, lighting — across the whole house. Open a
          collection below to read its guides in full.
        </p>

        {/* Text index rather than 31 image cards: every hub link and
            guide count is preserved, without a wall of repeated
            portrait imagery competing with the guides themselves. */}
        <div className="mt-12 grid grid-cols-1 gap-x-10 md:grid-cols-2">
          {categories.map((category) => {
            const count = getPublishedArticlesByCategory(category.slug, db).length;
            return (
              <article
                key={category.slug}
                className="border-b border-[#D2C0A8]/70 py-6"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-headline text-xl text-[#242220]">
                    <Link
                      href={`/categories/${category.slug}`}
                      className="hover:text-[#7A6350]"
                    >
                      {category.name}
                    </Link>
                  </h2>
                  <p className="shrink-0 text-xs tracking-[0.14em] text-[#7A6350] uppercase">
                    {count} {count === 1 ? "guide" : "guides"}
                  </p>
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#49392E]/85">
                  {category.intro}
                </p>
                <Link
                  href={`/categories/${category.slug}`}
                  className="mt-3 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 hover:text-[#242220]"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C2A77D]" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
