import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { buildStaticPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

// Canonical stays /articles for every page of the archive; the
// ?page= variants are crawlable navigation, not separate documents
// competing with the archive itself.
export const metadata: Metadata = buildStaticPageMetadata({
  title: "All Articles",
  description:
    "Browse every Maison Élégance interior design guide: quiet luxury living rooms, elegant bedrooms, kitchens, bathrooms, colour palettes and styling ideas.",
  path: "/articles",
});

const PAGE_SIZE = 12;

interface ArticlesIndexPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function ArticlesIndexPage({
  searchParams,
}: ArticlesIndexPageProps) {
  const db = readCMSDatabase();
  const articles = getPublishedArticles(db);
  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const requested = Number.parseInt((await searchParams).page || "1", 10);
  const page = Number.isFinite(requested)
    ? Math.min(Math.max(requested, 1), totalPages)
    : 1;
  const pageArticles = articles.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );
  const pageHref = (n: number) => (n <= 1 ? "/articles" : `/articles?page=${n}`);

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
        <p className="mt-3 text-xs tracking-[0.14em] text-[#7A6350] uppercase">
          Page {page} of {totalPages} · {articles.length} guides
        </p>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {pageArticles.map((article) => (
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

        {totalPages > 1 && (
          <nav
            aria-label="Article archive pages"
            className="mt-16 flex flex-wrap items-center justify-center gap-3"
          >
            {page > 1 && (
              <Link
                href={pageHref(page - 1)}
                rel="prev"
                className="border border-[#49392E] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]"
              >
                Previous
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={pageHref(n)}
                aria-current={n === page ? "page" : undefined}
                className={`border px-4 py-3 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                  n === page
                    ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                    : "border-[#D2C0A8] text-[#49392E] hover:border-[#49392E]"
                }`}
              >
                {n}
              </Link>
            ))}
            {page < totalPages && (
              <Link
                href={pageHref(page + 1)}
                rel="next"
                className="border border-[#49392E] px-6 py-3 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]"
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
