"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorialImage } from "./EditorialImage";
import type { ImageSourceType } from "@/lib/cms/types";

// Slim card DTO: passing full Article objects to this client component
// serialised every article body/FAQ/Pinterest field into the homepage
// HTML (~500KB). Only the fields the cards render cross the boundary.
export interface ArticleCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  publishedAt: string;
  heroImage?: string;
  heroImageAlt: string;
  heroImageSourceType?: ImageSourceType;
  pinDescription: string;
  utmCampaign?: string;
  utmContent?: string;
}

interface LatestArticlesGridProps {
  articles: ArticleCardData[];
  pageSize?: number;
}

export function LatestArticlesGrid({
  articles,
  pageSize = 6,
}: LatestArticlesGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const uniqueCategories = Array.from(
    new Map(articles.map((a) => [a.categorySlug, a.categoryName])).entries()
  );

  const filtered =
    selectedCategory === "all"
      ? articles
      : articles.filter((a) => a.categorySlug === selectedCategory);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visible.length < filtered.length;

  return (
    <section
      id="latest-articles"
      aria-labelledby="latest-heading"
      className="bg-[#F8F5EE] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D2C0A8] pb-8 md:flex-row md:items-end">
          <div>
            <p className="editorial-label text-[#7A6350]">Journal Archive</p>
            <h2
              id="latest-heading"
              className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
            >
              Latest Articles
            </h2>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setVisibleCount(pageSize);
              }}
              className={`border px-3.5 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors ${
                selectedCategory === "all"
                  ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                  : "border-[#D2C0A8] text-[#49392E] hover:border-[#C2A77D]"
              }`}
            >
              All ({articles.length})
            </button>
            {uniqueCategories.map(([slug, name]) => (
              <button
                key={slug}
                type="button"
                onClick={() => {
                  setSelectedCategory(slug);
                  setVisibleCount(pageSize);
                }}
                className={`border px-3.5 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors ${
                  selectedCategory === slug
                    ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                    : "border-[#D2C0A8] text-[#49392E] hover:border-[#C2A77D]"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((article) => {
            const formattedDate = new Date(
              article.publishedAt
            ).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            });

            return (
              <article
                key={article.id}
                className="flex flex-col border-b border-[#D2C0A8]/60 pb-8"
              >
                <Link
                  href={`/articles/${article.slug}`}
                  className="block"
                  aria-label={article.title}
                >
                  <EditorialImage
                    imageUrl={article.heroImage}
                    alt={article.heroImageAlt}
                    sourceType={article.heroImageSourceType}
                    destinationPath={`/articles/${article.slug}`}
                    pinterestDescription={article.pinDescription}
                    utmCampaign={article.utmCampaign}
                    utmContent={article.utmContent}
                    aspectClass="aspect-[2/3]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    quality={70}
                  />
                </Link>

                <div className="mt-5 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/categories/${article.categorySlug}`}
                      className="editorial-label text-[#7A6350] hover:text-[#49392E]"
                    >
                      {article.categoryName}
                    </Link>
                    <time
                      dateTime={article.publishedAt}
                      className="text-[11px] text-[#7A6350]"
                    >
                      {formattedDate}
                    </time>
                  </div>

                  <h3 className="mt-2.5 font-headline text-xl leading-snug text-[#242220] sm:text-2xl">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="transition-colors hover:text-[#7A6350]"
                    >
                      {article.title}
                    </Link>
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#49392E]/85">
                    {article.excerpt}
                  </p>

                  <div className="mt-5">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="inline-flex items-center text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 transition-colors hover:text-[#242220]"
                    >
                      Read Article
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {hasMore && (
          <div className="mt-14 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + pageSize)}
              className="border border-[#49392E] bg-transparent px-8 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]"
            >
              Load More Articles
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
