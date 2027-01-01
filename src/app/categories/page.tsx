import type { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedArticles,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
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
        <p className="editorial-label text-[#7A6350]">Browse by Room & Theme</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220] sm:text-5xl">
          Interior Design Categories
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#49392E]">
          Start with the room you are decorating, or follow a theme —
          colour, materials, lighting — across the whole house.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const count = getPublishedArticlesByCategory(category.slug, db).length;
            return (
              <article key={category.slug}>
                <Link href={`/categories/${category.slug}`} className="block">
                  <EditorialImage
                    imageUrl={category.heroImage}
                    alt={category.heroImageAlt}
                    sourceType={category.heroImageSourceType}
                    destinationPath={`/categories/${category.slug}`}
                    aspectClass="aspect-[2/3]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    quality={70}
                  />
                </Link>
                <h2 className="mt-4 font-headline text-xl text-[#242220]">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="hover:text-[#7A6350]"
                  >
                    {category.name}
                  </Link>
                </h2>
                <p className="mt-1 text-xs tracking-[0.14em] text-[#7A6350] uppercase">
                  {count} {count === 1 ? "guide" : "guides"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#49392E]/85">
                  {category.intro}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
