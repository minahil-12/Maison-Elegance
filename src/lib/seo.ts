import type { Metadata } from "next";
import type { Article, Author, Category, SiteSettings } from "./cms/types";
import { buildAbsoluteUrl, SITE_BASE_URL } from "./pinterest";

/**
 * Strip a trailing " | Maison Élégance" brand suffix.
 * CMS meta titles already carry the suffix, and the root layout title
 * template (`%s | Maison Élégance`) appends it again, producing
 * "… | Maison Élégance | Maison Élégance" in live <title> tags.
 * Use this in generateMetadata() before returning a CMS title.
 */
export function stripBrandSuffix(title: string): string {
  return title.replace(/\s*[|\-]\s*Maison Élégance\s*$/u, "").trim();
}

/**
 * Metadata for a static page (about, contact, policy pages, …).
 * OpenSEO audit finding: these pages set title/description/canonical
 * but no openGraph/twitter, so they inherited the homepage OG card
 * (og:url = homepage). This gives each page its own OG/Twitter card
 * with the correct per-page URL.
 */
export function buildStaticPageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const canonical = buildAbsoluteUrl(path);
  const fullTitle = `${title} | Maison Élégance`;
  const ogImage = image || "/images/editorial/hero-luxury-mansion-salon.jpg";
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title: fullTitle,
      description,
      images: [{ url: ogImage, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    description: settings.description,
    url: SITE_BASE_URL,
    logo: buildAbsoluteUrl("/images/brand/maison-elegance-logo.jpg"),
    sameAs: settings.pinterestProfileUrl ? [settings.pinterestProfileUrl] : [],
    inLanguage: "en",
    contactPoint: {
      "@type": "ContactPoint",
      email: settings.contactEmail,
      contactType: "editorial",
    },
  };
}

export function buildWebSiteJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.brandName,
    description: settings.tagline,
    url: SITE_BASE_URL,
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_BASE_URL}/search?q={search_term_string}`,
      "query-input": {
        "@type": "PropertyValueSpecification",
        valueRequired: true,
        valueName: "search_term_string",
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(item.path),
    })),
  };
}

export function buildArticleJsonLd(
  article: Article,
  author: Author | undefined,
  settings: SiteSettings
) {
  const canonical = buildAbsoluteUrl(`/articles/${article.slug}`);
  // Fall back to the site editorial image so BlogPosting always carries
  // an image (e.g. the kitchen article, whose hero is not yet uploaded).
  const image = buildAbsoluteUrl(
    article.heroImage || "/images/editorial/hero-luxury-mansion-salon.jpg"
  );

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    headline: article.title,
    description: article.seo.metaDescription || article.excerpt,
    image: [image],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    articleSection: article.categoryName,
    // Speakable: point voice/AEO surfaces at the Quick Answer box
    // rendered by the article template (id="quick-answer"). Only
    // emitted when the article actually has a quickAnswer, so the
    // selector never dangles on articles without one.
    ...(article.quickAnswer?.trim()
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: ["#quick-answer"],
          },
        }
      : {}),
    inLanguage: "en",
    isAccessibleForFree: true,
    wordCount: [
      article.quickAnswer || "",
      ...article.intro,
      ...article.sections.flatMap((s) => s.body),
      article.closingNote || "",
    ]
      .join(" ")
      .split(/\s+/)
      .filter(Boolean).length,
    keywords: [
      article.seo.focusKeyword,
      ...article.seo.secondaryKeywords,
    ].join(", "),
    author: {
      "@type": "Organization",
      name: author?.name || settings.brandName,
      url: SITE_BASE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: settings.brandName,
      url: SITE_BASE_URL,
      logo: {
        "@type": "ImageObject",
        url: buildAbsoluteUrl("/images/brand/maison-elegance-logo.jpg"),
      },
    },
  };
}

export function buildCollectionPageJsonLd(
  category: Category,
  articles: Article[]
) {
  const canonical = buildAbsoluteUrl(`/categories/${category.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    url: canonical,
    name: category.name,
    description: category.metaDescription,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", url: SITE_BASE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: buildAbsoluteUrl(`/articles/${article.slug}`),
        name: article.title,
      })),
    },
  };
}
