import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink } from "lucide-react";
import { getArticleBySlug, getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { ShareControls } from "@/components/ShareControls";
import { NewsletterSection } from "@/components/NewsletterSection";
import { AdSlot } from "@/components/AdSlot";
import { PinterestIcon } from "@/components/PinterestIcon";
import { ViewTracker } from "@/components/ViewTracker";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  INDEXABLE_ROBOTS,
  serializeJsonLd,
  SITE_NAME,
  stripBrandSuffix,
} from "@/lib/seo";
import { buildAbsoluteUrl } from "@/lib/pinterest";

// Render inline markdown links stored in CMS copy: internal
// [anchor](/articles/slug) or [anchor](/categories/slug), and
// external editorial citations [anchor](https://…). External
// links open in a new tab with rel="noopener noreferrer" and are
// allowlisted to https only, so CMS copy can never inject a
// javascript: or data: href.
const INLINE_LINK_RE =
  /(\[[^\]]+\]\((?:\/(?:articles|categories)\/[a-z0-9-]+|https:\/\/[^)\s]+)\))/g;

function renderInlineLinks(text: string) {
  const parts = text.split(INLINE_LINK_RE);
  return parts.map((part, i) => {
    const m = part.match(
      /^\[([^\]]+)\]\((\/(?:articles|categories)\/[a-z0-9-]+|https:\/\/[^)\s]+)\)$/
    );
    if (!m) return part;
    const className =
      "text-[#49392E] underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]";
    if (m[2].startsWith("https://")) {
      return (
        <a
          key={i}
          href={m[2]}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {m[1]}
        </a>
      );
    }
    return (
      <Link key={i} href={m[2]} className={className}>
        {m[1]}
      </Link>
    );
  });
}

/**
 * Bold lead-in for list copy (key takeaways, designer tips, palette
 * notes): bolds the text before the first colon or em dash when it
 * reads as a label (<= 8 words), otherwise the first four words of
 * a longer item. Short items are left plain. The remainder still
 * goes through renderInlineLinks so contextual links keep working.
 */
function renderBoldLeadIn(text: string) {
  const trimmed = text.trim();
  const labelled = trimmed.match(/^(.{2,60}?)(\s*:\s+|\s*—\s*)([\s\S]+)$/);
  if (labelled && labelled[1].trim().split(/\s+/).length <= 8) {
    const separator = labelled[2].includes(":") ? ": " : " — ";
    return (
      <>
        <strong className="font-semibold">
          {labelled[1].trim()}
          {separator}
        </strong>
        {renderInlineLinks(labelled[3].trim())}
      </>
    );
  }
  const words = trimmed.split(/\s+/);
  if (words.length > 7) {
    return (
      <>
        <strong className="font-semibold">{words.slice(0, 4).join(" ")} </strong>
        {renderInlineLinks(words.slice(4).join(" "))}
      </>
    );
  }
  return renderInlineLinks(trimmed);
}

/**
 * Shared article renderer. The public route
 * (src/app/articles/[slug]/page.tsx) is statically generated with
 * ISR and never reads searchParams/cookies; the admin preview
 * route (src/app/preview/articles/[slug]/page.tsx) is the only
 * dynamic entry point and passes isPreview after auth. Keeping
 * preview out of the public route is what lets articles be
 * CDN-cached like every other template.
 */
export async function buildArticleMetadata(
  slug: string,
  isPreview: boolean
): Promise<Metadata> {

  const db = readCMSDatabase();
  const article = getArticleBySlug(slug, isPreview, db);
  if (!article) return {};

  const author = db.authors.find((a) => a.id === article.authorId);
  const canonical =
    article.seo.canonicalUrl || buildAbsoluteUrl(`/articles/${article.slug}`);
  const ogImage =
    article.seo.ogImage ||
    article.heroImage ||
    "/images/editorial/hero-luxury-mansion-salon.jpg";

  return {
    // CMS metaTitle already ends with "| Maison Élégance"; the layout
    // template adds it again. Strip it here so <title> has it once.
    title: stripBrandSuffix(article.seo.metaTitle || article.title),
    description: article.seo.metaDescription || article.excerpt,
    alternates: { canonical },
    robots:
      isPreview || article.seo.noIndex || article.status !== "published"
        ? { index: false, follow: false }
        : INDEXABLE_ROBOTS,
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "en_US",
      title: article.seo.metaTitle || article.title,
      description: article.seo.metaDescription || article.excerpt,
      url: canonical,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [author?.name || db.siteSettings.brandName],
      section: article.categoryName,
      tags: [article.seo.focusKeyword, ...article.seo.secondaryKeywords],
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                // Real measured dimensions stored in CMS
                // (heroImageWidth/Height); omitted when unknown
                // rather than guessed.
                ...(article.heroImageWidth && article.heroImageHeight
                  ? {
                      width: article.heroImageWidth,
                      height: article.heroImageHeight,
                    }
                  : {}),
                alt: article.heroImageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: article.seo.metaTitle || article.title,
      description: article.seo.metaDescription || article.excerpt,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export async function ArticleView({
  slug,
  isPreview,
}: {
  slug: string;
  isPreview: boolean;
}) {

  const db = readCMSDatabase();
  const article = getArticleBySlug(slug, isPreview, db);

  if (!article) {
    notFound();
  }

  const author = db.authors.find((a) => a.id === article.authorId);
  const publishedList = getPublishedArticles(db);
  const relatedArticles = [
    ...article.relatedArticleSlugs
      .map((slug) => publishedList.find((a) => a.slug === slug))
      .filter((a): a is NonNullable<typeof a> => Boolean(a) && a!.slug !== article.slug),
    ...publishedList.filter(
      (a) =>
        a.slug !== article.slug &&
        a.categorySlug === article.categorySlug &&
        !article.relatedArticleSlugs.includes(a.slug)
    ),
  ].slice(0, 4);

  const affiliates = db.affiliates.filter(
    (aff) => aff.enabled && article.affiliateIds.includes(aff.id)
  );

  const articleJsonLd = buildArticleJsonLd(article, author, db.siteSettings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: article.categoryName, path: `/categories/${article.categorySlug}` },
    { name: article.title, path: `/articles/${article.slug}` },
  ]);

  const faqJsonLd =
    article.faq && article.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }
      : null;

  // AEO blocks: normalise defensively so malformed/partial CMS
  // backfill (empty columns, ragged rows, blank items) renders
  // nothing rather than a broken table/callout.
  const comparisonColumns = (article.comparisonTable?.columns || [])
    .map((c) => c.trim())
    .filter(Boolean);
  const comparisonRows = (article.comparisonTable?.rows || [])
    .map((row) =>
      comparisonColumns.map((_, i) => (row[i] || "").trim())
    )
    .filter((row) => row.some(Boolean));
  const showComparisonTable =
    comparisonColumns.length >= 2 && comparisonRows.length > 0;
  const getTheLookItems = (article.getTheLook?.items || []).filter(
    (item) => item.label?.trim() && item.text?.trim()
  );

  const pubDate = new Date(article.publishedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const modDate = new Date(article.updatedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-[#F8F5EE]">
      <ViewTracker
        event="article_view"
        payload={{ slug: article.slug, category: article.categorySlug }}
      />

      {isPreview && article.status !== "published" && (
        <div className="border-b border-[#C2A77D] bg-[#49392E] px-4 py-2.5 text-center text-xs tracking-[0.14em] text-[#F8F5EE] uppercase">
          Editorial Preview Mode ({article.status}) — Not publicly indexed
        </div>
      )}

      {/* Article Header */}
      <article>
        <header className="border-b border-[#D2C0A8]/70 bg-[#F8F5EE] pt-10 pb-12 sm:pt-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#7A6350]"
            >
              <Link href="/" className="hover:text-[#49392E]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/categories/${article.categorySlug}`}
                className="hover:text-[#49392E]"
              >
                {article.categoryName}
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate text-[#49392E]" aria-current="page">
                {article.title}
              </span>
            </nav>

            <Link
              href={`/categories/${article.categorySlug}`}
              className="editorial-label text-[#7A6350] hover:text-[#49392E]"
            >
              {article.categoryName}
            </Link>

            <h1 className="mt-3 font-headline text-3xl leading-[1.12] text-[#242220] sm:text-5xl">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-4 font-editorial text-xl leading-relaxed text-[#49392E]/90 italic sm:text-2xl">
                {article.subtitle}
              </p>
            )}

            {article.quickAnswer?.trim() && (
              <aside
                aria-label="Quick answer"
                className="aeo-quick-answer mt-8 border border-[#C2A77D]/80 bg-[#EDE5D8]/60 p-6 sm:p-7"
              >
                <p className="editorial-label text-[#7A6350]">Quick Answer</p>
                {/* id + speakable class are the BlogPosting speakable
                    cssSelector target (see buildArticleJsonLd). */}
                <p
                  id="quick-answer"
                  className="speakable mt-2.5 text-base leading-[1.75] text-[#242220] sm:text-[17px]"
                >
                  {renderInlineLinks(article.quickAnswer.trim())}
                </p>
              </aside>
            )}

            {/* Jump links above the hero: Pinterest visitors land on
                a numbered promise, so give them a one-tap path to
                each idea before the tall hero and introduction.
                Horizontally scrollable chips keep this to two lines
                on mobile instead of a full contents block. */}
            {article.sections.length > 2 && (
              <nav aria-label="Jump to an idea in this guide" className="mt-7">
                <p className="editorial-label text-[#7A6350]">
                  In This Guide · {article.sections.length} Ideas — Jump
                  Straight In
                </p>
                <ol className="mt-3 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {article.sections.map((sec, idx) => (
                    <li key={sec.id} className="shrink-0">
                      <a
                        href={`#${sec.id}`}
                        className="block max-w-[230px] truncate border border-[#C2A77D]/70 bg-[#EDE5D8]/50 px-3.5 py-2 text-xs text-[#49392E] transition-colors hover:border-[#49392E] hover:bg-[#EDE5D8]"
                      >
                        {idx + 1}. {sec.heading.replace(/^\d+\.\s*/, "")}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="mt-8 flex flex-col justify-between gap-4 border-y border-[#D2C0A8]/70 py-4 text-xs text-[#7A6350] sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-medium text-[#49392E]">
                  By{" "}
                  <Link
                    href="/about#editorial-team"
                    className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
                  >
                    {author?.name || db.siteSettings.brandName}
                  </Link>
                </span>
                <span>·</span>
                <span>
                  Published <time dateTime={article.publishedAt}>{pubDate}</time>
                </span>
                {article.updatedAt !== article.publishedAt && (
                  <>
                    <span>·</span>
                    <span>
                      Updated <time dateTime={article.updatedAt}>{modDate}</time>
                    </span>
                  </>
                )}
                <span>·</span>
                <span>{article.readingTimeMinutes} min read</span>
              </div>

              <ShareControls
                title={article.title}
                slug={article.slug}
                imageUrl={article.heroImage}
                description={article.pinterest.pinDescription}
                utmCampaign={article.pinterest.utmCampaign}
              />
            </div>
          </div>

          {/* Hero Photography */}
          <div className="mx-auto mt-10 max-w-3xl px-4 sm:px-6">
            <EditorialImage
              imageUrl={article.heroImage}
              alt={article.heroImageAlt}
              caption={article.heroImageCaption}
              sourceType={article.heroImageSourceType}
              destinationPath={`/articles/${article.slug}`}
              pinterestDescription={article.pinterest.pinDescription}
              utmCampaign={article.pinterest.utmCampaign}
              utmContent={article.pinterest.utmContent}
              aspectClass="aspect-[4/5] sm:aspect-[2/3]"
              priority
              showCaption
              sizes="(max-width: 768px) calc(100vw - 2rem), 720px"
              plateTitle={article.title}
              plateSubtitle={article.excerpt}
            />
          </div>
        </header>

        {/* Main Reading Layout with Sticky Table of Contents */}
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Sticky Left TOC on Desktop */}
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-32 border-l border-[#C2A77D]/60 pl-5">
                <p className="editorial-label text-[#7A6350]">In This Guide</p>
                <nav aria-label="Table of contents" className="mt-4">
                  <ol className="space-y-2.5 text-xs leading-relaxed text-[#49392E]/85">
                    {article.sections.map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          className="block transition-colors hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>

                <AdSlot
                  slot="desktopSidebar"
                  settings={db.siteSettings}
                  className="mt-10"
                />
              </div>
            </aside>

            {/* Primary Reading Column (~780px width) */}
            <div className="mx-auto w-full max-w-[780px] lg:col-span-9">
              {/* Mobile Table of Contents */}
              {article.sections.length > 2 && (
                <details className="mb-10 border border-[#D2C0A8] bg-[#EDE5D8]/55 p-5 lg:hidden">
                  <summary className="cursor-pointer editorial-label text-[#49392E]">
                    Table of Contents ({article.sections.length} Sections)
                  </summary>
                  <ol className="mt-4 space-y-2 text-sm text-[#49392E]">
                    {article.sections.map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          className="hover:underline decoration-[#C2A77D]"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              )}

              {/* Article Introduction */}
              <div className="space-y-5 text-base leading-[1.85] text-[#242220]/90 sm:text-[17px]">
                {article.intro.map((para, idx) => (
                  <p key={idx}>{renderInlineLinks(para)}</p>
                ))}
              </div>

              {article.keyTakeaways && article.keyTakeaways.length > 0 && (
                <aside
                  aria-label="Key points"
                  className="mt-10 border border-[#D2C0A8] bg-[#EDE5D8]/50 p-6 sm:p-7"
                >
                  <p className="editorial-label text-[#7A6350]">Key Points</p>
                  <ul className="mt-4 space-y-2.5">
                    {article.keyTakeaways.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex gap-3 text-sm leading-relaxed text-[#242220] sm:text-base"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C2A77D]"
                        />
                        <span>{renderBoldLeadIn(point)}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}

              {showComparisonTable && (
                <section
                  aria-label={article.comparisonTable?.title || "Comparison table"}
                  className="mt-10"
                >
                  <p className="editorial-label text-[#7A6350]">At a Glance</p>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                    {article.comparisonTable?.title || "Comparison Table"}
                  </h2>
                  <div className="mt-6 overflow-x-auto border border-[#D2C0A8]">
                    <table className="w-full min-w-[560px] border-collapse text-left text-sm leading-relaxed">
                      <caption className="sr-only">
                        {article.comparisonTable?.title || "Comparison table"}
                      </caption>
                      <thead>
                        <tr className="bg-[#EDE5D8]/70">
                          {comparisonColumns.map((col, colIdx) => (
                            <th
                              key={colIdx}
                              scope="col"
                              className="border-b border-[#D2C0A8] px-5 py-3 text-[11px] font-medium tracking-[0.14em] text-[#7A6350] uppercase"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {comparisonRows.map((row, rowIdx) => (
                          <tr
                            key={rowIdx}
                            className="border-b border-[#D2C0A8]/60 last:border-b-0"
                          >
                            {row.map((cell, cellIdx) =>
                              cellIdx === 0 ? (
                                <th
                                  key={cellIdx}
                                  scope="row"
                                  className="px-5 py-4 align-top font-headline text-base font-normal text-[#242220]"
                                >
                                  {renderInlineLinks(cell)}
                                </th>
                              ) : (
                                <td
                                  key={cellIdx}
                                  className="px-5 py-4 align-top text-[#49392E]/90"
                                >
                                  {renderInlineLinks(cell)}
                                </td>
                              )
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              <AdSlot
                slot="belowArticleIntro"
                settings={db.siteSettings}
              />

              {/* Structured Editorial Sections */}
              <div className="mt-12 space-y-16">
                {article.sections.map((section, idx) => (
                  <Fragment key={section.id}>
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-32 border-t border-[#D2C0A8]/60 pt-10"
                  >
                    <h2 className="font-headline text-2xl leading-snug text-[#242220] sm:text-3xl">
                      {section.heading}
                    </h2>

                    {section.subheading && (
                      <h3 className="mt-2 font-editorial text-xl text-[#7A6350] italic">
                        {section.subheading}
                      </h3>
                    )}

                    {(section.imageUrl || section.imageSourceType === "owner_supplied") && (
                      <div className="my-8">
                        <EditorialImage
                          imageUrl={section.imageUrl}
                          alt={section.imageAlt || section.heading}
                          caption={section.imageCaption}
                          sourceType={section.imageSourceType || "conceptual_ai"}
                          destinationPath={`/articles/${article.slug}#${section.id}`}
                          pinterestDescription={
                            section.pinterestCaption ||
                            `${section.heading} — ${article.title}`
                          }
                          utmCampaign={article.pinterest.utmCampaign}
                          utmContent={section.utmContent || section.id}
                          aspectClass="aspect-[2/3]"
                          showCaption
                          sizes="(max-width: 768px) 100vw, 720px"
                          plateTitle={section.heading}
                          plateSubtitle={section.subheading}
                        />
                      </div>
                    )}

                    <div className="mt-5 space-y-4 text-base leading-[1.85] text-[#242220]/90 sm:text-[17px]">
                      {section.body.map((p, pIdx) => (
                        <p key={pIdx}>{renderInlineLinks(p)}</p>
                      ))}
                    </div>

                    {/* Structured Design Specification Card when present */}
                    {(section.colourPaletteDetails ||
                      section.furnitureAndMaterials ||
                      section.lightingRecommendations ||
                      section.practicalAdvice) && (
                      <div className="mt-8 grid grid-cols-1 gap-4 border border-[#D2C0A8] bg-[#EDE5D8]/45 p-6 sm:grid-cols-2">
                        {section.colourPaletteDetails && (
                          <div>
                            <p className="editorial-label text-[#7A6350]">
                              Colour Palette
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#49392E]">
                              {section.colourPaletteDetails}
                            </p>
                          </div>
                        )}
                        {section.furnitureAndMaterials && (
                          <div>
                            <p className="editorial-label text-[#7A6350]">
                              Furniture & Materials
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#49392E]">
                              {section.furnitureAndMaterials}
                            </p>
                          </div>
                        )}
                        {section.lightingRecommendations && (
                          <div>
                            <p className="editorial-label text-[#7A6350]">
                              Lighting Notes
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#49392E]">
                              {section.lightingRecommendations}
                            </p>
                          </div>
                        )}
                        {section.practicalAdvice && (
                          <div>
                            <p className="editorial-label text-[#7A6350]">
                              Stylist Advice
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-[#49392E]">
                              {section.practicalAdvice}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {idx === 2 && (
                      <AdSlot
                        slot="betweenArticleSections"
                        settings={db.siteSettings}
                      />
                    )}
                  </section>

                    {article.designerTips &&
                      article.designerTips.length > 0 &&
                      idx === Math.min(3, article.sections.length - 1) && (
                        <aside
                          aria-label="Designer's pro tips"
                          className="mt-16 bg-[#49392E] p-6 text-[#F8F5EE] sm:p-8"
                        >
                          <p className="editorial-label text-[#C2A77D]">
                            Designer&rsquo;s Pro Tips
                          </p>
                          <h2 className="mt-2 font-headline text-2xl sm:text-3xl">
                            {article.designerTipsSubtitle ||
                              "Styling Secrets From the Studio"}
                          </h2>
                          <ol className="mt-6 space-y-5">
                            {article.designerTips.map((tip, tipIdx) => (
                              <li key={tipIdx} className="flex gap-4">
                                <span className="font-headline text-xl text-[#C2A77D]">
                                  {String(tipIdx + 1).padStart(2, "0")}
                                </span>
                                <p className="text-sm leading-relaxed text-[#F8F5EE]/90 sm:text-base">
                                  {renderBoldLeadIn(tip)}
                                </p>
                              </li>
                            ))}
                          </ol>
                        </aside>
                      )}
                  </Fragment>
                ))}
              </div>


              {article.palettePairings && article.palettePairings.length > 0 && (
                <section aria-label="Colour palette and material pairings" className="mt-16">
                  <p className="editorial-label text-[#7A6350]">Colour &amp; Material</p>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                    Palette &amp; Material Pairings
                  </h2>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {article.palettePairings.map((pairing, idx) => (
                      <div key={idx} className="border border-[#D2C0A8] bg-[#FFFFFF]/60 p-6">
                        {pairing.swatches && pairing.swatches.length > 0 && (
                          <div className="mb-4 flex gap-2" aria-hidden="true">
                            {pairing.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="h-7 w-7 rounded-full border border-[#D2C0A8]"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        )}
                        <h3 className="font-headline text-lg text-[#242220]">{pairing.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#49392E]">
                          <strong className="font-semibold">Palette:</strong> {pairing.palette}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#49392E]">
                          <strong className="font-semibold">Materials:</strong> {pairing.materials}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#49392E]/85 italic">
                          {renderBoldLeadIn(pairing.note)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {article.budgetVsLuxury && article.budgetVsLuxury.length > 0 && (
                <section aria-label="Budget versus luxury breakdown" className="mt-16">
                  <p className="editorial-label text-[#7A6350]">Spend Where It Shows</p>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                    Budget vs. Luxury Breakdown
                  </h2>
                  <div className="mt-6 border border-[#D2C0A8]">
                    <div className="hidden grid-cols-12 gap-4 border-b border-[#D2C0A8] bg-[#EDE5D8]/70 px-5 py-3 text-[11px] tracking-[0.14em] text-[#7A6350] uppercase sm:grid">
                      <span className="col-span-3">Element</span>
                      <span className="col-span-4">Budget Approach</span>
                      <span className="col-span-5">Luxury Approach</span>
                    </div>
                    {article.budgetVsLuxury.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 border-b border-[#D2C0A8]/60 px-5 py-4 last:border-b-0 sm:grid-cols-12 sm:gap-4"
                      >
                        <p className="font-headline text-base text-[#242220] sm:col-span-3">
                          {row.element}
                        </p>
                        <p className="text-sm leading-relaxed text-[#49392E]/85 sm:col-span-4">
                          <span className="font-medium text-[#7A6350] sm:hidden">Budget: </span>
                          {row.budget}
                        </p>
                        <p className="text-sm leading-relaxed text-[#49392E] sm:col-span-5">
                          <span className="font-medium text-[#7A6350] sm:hidden">Luxury: </span>
                          {row.luxury}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {article.closingNote && (
                <div className="mt-14 border-l-2 border-[#C2A77D] bg-[#EDE5D8]/50 p-6">
                  <p className="editorial-label text-[#7A6350]">
                    Editorial Takeaway
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#242220] sm:text-base">
                    {article.closingNote}
                  </p>
                </div>
              )}


              {getTheLookItems.length > 0 && (
                <aside
                  aria-label={article.getTheLook?.title || "Get the look"}
                  className="mt-16 border border-[#C2A77D]/80 bg-[#EDE5D8]/50 p-6 sm:p-8"
                >
                  <p className="editorial-label text-[#7A6350]">Get the Look</p>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                    {article.getTheLook?.title || "Recreate This Look"}
                  </h2>
                  <ul className="mt-6 space-y-4">
                    {getTheLookItems.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex gap-3 text-sm leading-relaxed text-[#242220] sm:text-base"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#C2A77D]"
                        />
                        <span>
                          <strong className="font-semibold">
                            {item.label.trim()}:{" "}
                          </strong>
                          {renderInlineLinks(item.text.trim())}
                          {item.href?.trim() &&
                            (item.href.trim().startsWith("/") ? (
                              <>
                                {" "}
                                <Link
                                  href={item.href.trim()}
                                  className="text-[#49392E] underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
                                >
                                  See how
                                </Link>
                              </>
                            ) : (
                              <>
                                {" "}
                                <a
                                  href={item.href.trim()}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#49392E] underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
                                >
                                  See how
                                </a>
                              </>
                            ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}

              {article.faq && article.faq.length > 0 && (
                <section aria-label="Frequently asked questions" className="mt-16">
                  <p className="editorial-label text-[#7A6350]">Questions, Answered</p>
                  <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                    Frequently Asked Questions
                  </h2>
                  <div className="mt-6 divide-y divide-[#D2C0A8]/70 border-y border-[#D2C0A8]">
                    {article.faq.map((item, idx) => (
                      <details key={idx} className="group py-5">
                        <summary className="cursor-pointer font-headline text-lg text-[#242220] marker:text-[#C2A77D]">
                          {item.question}
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-[#49392E]/90 sm:text-base">
                          {item.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* Clearly Labelled Affiliate Recommendations (when configured & enabled) */}
              {affiliates.length > 0 && (
                <aside className="mt-14 border border-[#D2C0A8] bg-[#FFFFFF] p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D2C0A8]/60 pb-4">
                    <div>
                      <p className="editorial-label text-[#7A6350]">
                        Curated Sourcing
                      </p>
                      <h2 className="mt-1 font-headline text-2xl text-[#242220]">
                        Pieces to Recreate This Look
                      </h2>
                    </div>
                    <Link
                      href="/affiliate-disclosure"
                      className="text-[11px] text-[#7A6350] underline underline-offset-4 hover:text-[#49392E]"
                    >
                      Affiliate Disclosure
                    </Link>
                  </div>
                  <p className="mt-3 text-xs text-[#7A6350]">
                    Editorial note: Maison Élégance may earn a small commission
                    from qualifying links below at no additional cost to you.
                  </p>
                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {affiliates.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between border border-[#D2C0A8]/70 p-4"
                      >
                        <div>
                          <p className="editorial-label text-[#7A6350]">
                            {item.retailer}
                          </p>
                          <h3 className="mt-1 font-headline text-lg text-[#242220]">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[#49392E]/85">
                            {item.description}
                          </p>
                        </div>
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel={item.relAttribute || "sponsored noopener noreferrer"}
                          className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-6 hover:text-[#242220]"
                        >
                          <span>View at {item.retailer}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </aside>
              )}

              <AdSlot
                slot="afterArticleContent"
                settings={db.siteSettings}
              />

              {/* Pinterest Invitation Box */}
              <div className="mt-14 border border-[#C2A77D]/70 bg-[#EDE5D8]/60 p-8 text-center">
                <p className="editorial-label text-[#7A6350]">
                  Save & Collect Inspiration
                </p>
                <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
                  Explore More Interiors on Pinterest
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#49392E]/85">
                  Save your favourite rooms from this article to your Pinterest
                  boards and follow {db.siteSettings.pinterestHandle} for daily
                  architectural moodboards.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-4">
                  <a
                    href={db.siteSettings.pinterestProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
                  >
                    <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
                    <span>Follow Maison Élégance on Pinterest</span>
                  </a>
                </div>
              </div>

              {/* Author Box */}
              {author && (
                <div className="mt-10 border-t border-[#D2C0A8] pt-8">
                  <p className="editorial-label text-[#7A6350]">{author.role}</p>
                  <h3 className="mt-1 font-headline text-xl text-[#242220]">
                    <Link
                      href="/about#editorial-team"
                      className="hover:underline decoration-[#C2A77D] underline-offset-4"
                    >
                      {author.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#49392E]/85">
                    {author.bio}
                  </p>
                  <p className="mt-3 text-sm">
                    <Link
                      href="/editorial-policy"
                      className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
                    >
                      How we research and review our guides
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="border-t border-[#D2C0A8] bg-[#EDE5D8]/45 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="editorial-label text-[#7A6350]">Further Reading</p>
            <h2 className="mt-2 font-headline text-3xl text-[#242220]">
              Related Articles
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {relatedArticles.map((rel) => (
                <article key={rel.id}>
                  <Link href={`/articles/${rel.slug}`} className="block">
                    <EditorialImage
                      imageUrl={rel.heroImage}
                      alt={rel.heroImageAlt}
                      sourceType={rel.heroImageSourceType}
                      destinationPath={`/articles/${rel.slug}`}
                      pinterestDescription={rel.pinterest.pinDescription}
                      utmCampaign="related_articles"
                      utmContent={rel.slug}
                      aspectClass="aspect-[2/3]"
                    />
                  </Link>
                  <p className="mt-4 editorial-label text-[#7A6350]">
                    {rel.categoryName}
                  </p>
                  <h3 className="mt-1.5 font-headline text-xl text-[#242220]">
                    <Link
                      href={`/articles/${rel.slug}`}
                      className="hover:text-[#7A6350]"
                    >
                      {rel.title}
                    </Link>
                  </h3>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterSection settings={db.siteSettings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
        />
      )}
    </div>
  );
}
