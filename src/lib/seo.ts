import type { Article, Author, SiteSettings } from "./cms/types";
import { buildAbsoluteUrl, SITE_BASE_URL } from "./pinterest";

export function buildOrganizationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    description: settings.description,
    url: SITE_BASE_URL,
    logo: buildAbsoluteUrl("/images/brand/maison-elegance-logo.jpg"),
    sameAs: [settings.pinterestProfileUrl],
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
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_BASE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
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
  const image = article.heroImage
    ? buildAbsoluteUrl(article.heroImage)
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    headline: article.title,
    description: article.seo.metaDescription || article.excerpt,
    ...(image ? { image: [image] } : {}),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    articleSection: article.categoryName,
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
    },
  };
}
