import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { buildStaticPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildStaticPageMetadata({
  title: "All Articles",
  description:
    "Browse every Maison Élégance interior design guide: quiet luxury living rooms, elegant bedrooms, kitchens, bathrooms, colour palettes and styling ideas.",
  path: "/articles",
});

export default function ArticlesIndexPage() {
  const db = readCMSDatabase();
  const articles = getPublishedArticles(db);

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="editorial-label text-[#7A6350]">The Archive</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220] sm:text-5xl">
          All Articles
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#49392E]">
          Every published Maison Élégance guide, newest first — from quiet
          luxury living rooms and spa bathrooms to colour palettes, lighting
          and seasonal styling.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <article key={article.id}>
              <Link href={`/articles/${article.slug}`} className="block">
                <EditorialImage
                  imageUrl={article.heroImage}
                  alt={article.heroImageAlt}
                  sourceType={article.heroImageSourceType}
                  destinationPath={`/articles/${article.slug}`}
                  pinterestDescription={article.pinterest.pinDescription}
                  utmCampaign="articles_index"
                  utmContent={article.slug}
                  aspectClass="aspect-[2/3]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  quality={70}
                />
              </Link>
              <p className="mt-4 editorial-label text-[#7A6350]">
                <Link
                  href={`/categories/${article.categorySlug}`}
                  className="hover:text-[#49392E]"
                >
                  {article.categoryName}
                </Link>
              </p>
              <h2 className="mt-1.5 font-headline text-xl text-[#242220]">
                <Link
                  href={`/articles/${article.slug}`}
                  className="hover:text-[#7A6350]"
                >
                  {article.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#49392E]/85">
                {article.excerpt}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
