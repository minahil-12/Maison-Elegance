import type { MetadataRoute } from "next";
import {
  getPublishedArticles,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const revalidate = 3600;

/**
 * Real last-modified dates for static pages: the "Last updated" date
 * printed on each policy page, or the date the page last changed.
 * Update the entry here whenever the page copy changes — do not use
 * the current date or the latest article date, which would claim
 * every page changed whenever anything did.
 */
const STATIC_LAST_MODIFIED: Record<string, string> = {
  "/about": "2027-01-01",
  "/authors": "2027-01-01",
  "/contact": "2026-12-30",
  "/editorial-policy": "2027-01-01",
  "/privacy-policy": "2027-01-01",
  "/affiliate-disclosure": "2027-01-01",
  "/cookie-policy": "2027-01-01",
  "/terms-of-use": "2027-01-01",
  "/copyright": "2027-01-01",
};

/**
 * Date-only UTC lastmod, clamped to today. CMS timestamps have
 * carried local (PKT) wall-clock times labelled as UTC, which put
 * lastmod hours into the future; a date-only value clamped at the
 * current UTC date can never claim a page changed later than now.
 */
function lastModifiedDate(value: string | number | Date): string {
  const date = new Date(value);
  const now = new Date();
  const clamped = date.getTime() > now.getTime() ? now : date;
  return clamped.toISOString().slice(0, 10);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const db = readCMSDatabase();
  const publishedArticles = getPublishedArticles(db);

  // Article index pages change when an article is published/updated,
  // so their lastmod is the newest article's real updatedAt. Article
  // and category entries below likewise use each article's own
  // updatedAt/publishedAt from the CMS, never a bulk timestamp.
  const latestArticleAt =
    publishedArticles.length > 0
      ? lastModifiedDate(
          Math.max(
            ...publishedArticles.map((art) =>
              new Date(art.updatedAt || art.publishedAt).getTime()
            )
          )
        )
      : "2026-12-10";

  const indexRoutes = ["", "/articles", "/categories"].map((path) => ({
    // Home loc matches the canonical exactly: bare origin, no slash.
    url: buildAbsoluteUrl(path),
    lastModified: latestArticleAt,
  }));

  const staticRoutes = Object.entries(STATIC_LAST_MODIFIED).map(
    ([path, lastModified]) => ({
      url: buildAbsoluteUrl(path),
      lastModified: lastModifiedDate(lastModified),
    })
  );

  // Only include categories that are marked indexable AND have at least one published article
  const categoryRoutes = db.categories
    .filter(
      (cat) =>
        cat.indexable && getPublishedArticlesByCategory(cat.slug, db).length > 0
    )
    .map((cat) => ({
      url: buildAbsoluteUrl(`/categories/${cat.slug}`),
      // Category pages change when an article in them is published/updated.
      lastModified: lastModifiedDate(
        Math.max(
          ...getPublishedArticlesByCategory(cat.slug, db).map((art) =>
            new Date(art.updatedAt || art.publishedAt).getTime()
          )
        )
      ),
      ...(cat.heroImage ? { images: [buildAbsoluteUrl(cat.heroImage)] } : {}),
    }));

  const articleRoutes = publishedArticles.map((art) => ({
    url: buildAbsoluteUrl(`/articles/${art.slug}`),
    lastModified: lastModifiedDate(art.updatedAt || art.publishedAt),
    ...(art.heroImage ? { images: [buildAbsoluteUrl(art.heroImage)] } : {}),
  }));

  return [...indexRoutes, ...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
