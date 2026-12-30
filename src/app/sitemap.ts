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
  "/about": "2026-12-30",
  "/authors": "2026-12-30",
  "/contact": "2026-12-30",
  "/editorial-policy": "2026-12-30",
  "/privacy-policy": "2026-12-30",
  "/affiliate-disclosure": "2026-12-27",
  "/cookie-policy": "2026-12-30",
  "/terms-of-use": "2026-12-30",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const db = readCMSDatabase();
  const publishedArticles = getPublishedArticles(db);

  // Article index pages change when an article is published/updated,
  // so their lastmod is the newest article's real updatedAt. Article
  // and category entries below likewise use each article's own
  // updatedAt/publishedAt from the CMS, never a bulk timestamp.
  const latestArticleAt =
    publishedArticles.length > 0
      ? new Date(
          Math.max(
            ...publishedArticles.map((art) =>
              new Date(art.updatedAt || art.publishedAt).getTime()
            )
          )
        )
      : new Date("2026-12-10T10:00:00.000Z");

  const indexRoutes = ["", "/articles", "/categories"].map((path) => ({
    // Home loc matches the canonical exactly: bare origin, no slash.
    url: buildAbsoluteUrl(path),
    lastModified: latestArticleAt,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const staticRoutes = Object.entries(STATIC_LAST_MODIFIED).map(
    ([path, lastModified]) => ({
      url: buildAbsoluteUrl(path),
      lastModified: new Date(`${lastModified}T00:00:00.000Z`),
      changeFrequency: "monthly" as const,
      priority: 0.5,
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
      lastModified: new Date(
        Math.max(
          ...getPublishedArticlesByCategory(cat.slug, db).map((art) =>
            new Date(art.updatedAt || art.publishedAt).getTime()
          )
        )
      ),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...(cat.heroImage ? { images: [buildAbsoluteUrl(cat.heroImage)] } : {}),
    }));

  const articleRoutes = publishedArticles.map((art) => ({
    url: buildAbsoluteUrl(`/articles/${art.slug}`),
    lastModified: new Date(art.updatedAt || art.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.9,
    ...(art.heroImage ? { images: [buildAbsoluteUrl(art.heroImage)] } : {}),
  }));

  return [...indexRoutes, ...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
