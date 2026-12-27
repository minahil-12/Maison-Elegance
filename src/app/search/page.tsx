import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  getPublishedArticlesByCategory,
  readCMSDatabase,
  searchPublishedContent,
} from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Archive",
  description:
    "Search luxury interior design articles, dining room styles, room categories, and colour palettes on Maison Élégance.",
  alternates: { canonical: buildAbsoluteUrl("/search") },
  openGraph: {
    type: "website",
    siteName: "Maison Élégance",
    locale: "en_US",
    url: buildAbsoluteUrl("/search"),
    title: "Search Archive | Maison Élégance",
    description:
      "Search luxury interior design articles, dining room styles, room categories, and colour palettes on Maison Élégance.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Search Archive | Maison Élégance",
    description:
      "Search luxury interior design articles, dining room styles, room categories, and colour palettes on Maison Élégance.",
  },
  robots: { index: false, follow: true },
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", category = "" } = await searchParams;
  const db = readCMSDatabase();
  const results = searchPublishedContent(q, category || undefined, db);
  // Only surface populated, indexable categories: empty categories are
  // deliberately noindex and must not be linked from search.
  const visibleCategories = db.categories.filter(
    (cat) =>
      cat.indexable && getPublishedArticlesByCategory(cat.slug, db).length > 0
  );
  const visibleResultCategories = results.categories.filter((cat) =>
    visibleCategories.some((visible) => visible.slug === cat.slug)
  );

  return (
    <div className="bg-[#F8F5EE] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="editorial-label text-[#7A6350]">Editorial Archive</p>
          <h1 className="mt-2 font-headline text-4xl text-[#242220] sm:text-5xl">
            Search Maison Élégance
          </h1>

          <form
            action="/search"
            method="GET"
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#7A6350]" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search dining rooms, quiet luxury, marble, palettes..."
                aria-label="Search query"
                className="w-full border border-[#D2C0A8] bg-[#FFFFFF] py-3.5 pr-4 pl-11 text-sm text-[#242220] placeholder:text-[#7A6350] focus:border-[#C2A77D] focus:outline-none"
              />
            </div>
            <select
              name="category"
              defaultValue={category}
              aria-label="Filter by category"
              className="border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3.5 text-sm text-[#49392E] focus:border-[#C2A77D] focus:outline-none"
            >
              <option value="">All Categories</option>
              {visibleCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="border border-[#49392E] bg-[#49392E] px-7 py-3.5 text-[11px] tracking-[0.18em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
            >
              Search
            </button>
          </form>
        </div>

        <div className="mt-14 border-t border-[#D2C0A8] pt-10">
          <p className="editorial-label text-[#7A6350]">
            {results.articles.length}{" "}
            {results.articles.length === 1 ? "Article" : "Articles"} Found
            {q ? ` for “${q}”` : ""}
          </p>

          {visibleResultCategories.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {visibleResultCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="border border-[#C2A77D] bg-[#EDE5D8] px-4 py-2 text-xs tracking-[0.12em] text-[#49392E] uppercase hover:bg-[#49392E] hover:text-[#F8F5EE]"
                >
                  Category: {cat.name}
                </Link>
              ))}
            </div>
          )}

          {results.palettes.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.palettes.map((pal) => (
                <Link
                  key={pal.id}
                  href="/#colour-palettes"
                  className="flex items-center justify-between border border-[#D2C0A8] bg-[#FFFFFF] p-4 hover:border-[#C2A77D]"
                >
                  <div>
                    <p className="editorial-label text-[#7A6350]">Palette</p>
                    <p className="mt-1 font-headline text-lg text-[#242220]">
                      {pal.name}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {pal.swatches.map((s) => (
                      <span
                        key={s.hex}
                        className="h-6 w-6 border border-[#49392E]/15"
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {results.articles.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {results.articles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col border-b border-[#D2C0A8]/60 pb-8"
                >
                  <Link href={`/articles/${article.slug}`} className="block">
                    <EditorialImage
                      imageUrl={article.heroImage}
                      alt={article.heroImageAlt}
                      sourceType={article.heroImageSourceType}
                      destinationPath={`/articles/${article.slug}`}
                      pinterestDescription={article.pinterest.pinDescription}
                      aspectClass="aspect-[2/3]"
                    />
                  </Link>
                  <Link
                    href={`/categories/${article.categorySlug}`}
                    className="mt-4 editorial-label text-[#7A6350]"
                  >
                    {article.categoryName}
                  </Link>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220]">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="hover:text-[#7A6350]"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#49392E]/85">
                    {article.excerpt}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-[#D2C0A8] bg-[#EDE5D8]/50 p-10 text-center">
              <p className="font-headline text-2xl text-[#242220]">
                No matching published articles found
              </p>
              <p className="mt-2 text-sm text-[#49392E]/80">
                Try searching for &ldquo;dining&rdquo;, &ldquo;quiet
                luxury&rdquo;, &ldquo;bedroom&rdquo;, or &ldquo;travertine&rdquo;.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
