import type { MetadataRoute } from "next";
import {
  getPublishedArticles,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const db = readCMSDatabase();
  const publishedArticles = getPublishedArticles(db);

  // Use the most recent published article as the last-modified date for
  // static and category pages. Previously this was `new Date()`, which
  // made every page look newly changed on every crawl.
  const latestPublishedAt =
    publishedArticles.length > 0
      ? new Date(
          Math.max(
            ...publishedArticles.map((art) =>
              new Date(art.updatedAt || art.publishedAt).getTime()
            )
          )
        )
      : new Date("2026-12-10T10:00:00.000Z");

  const staticRoutes = [
    "",
    "/articles",
    "/categories",
    "/about",
    "/authors",
    "/contact",
    "/editorial-policy",
    "/privacy-policy",
    "/affiliate-disclosure",
    "/cookie-policy",
    "/terms-of-use",
  ].map((path) => ({
    // Home loc matches the canonical exactly (Next strips the
    // trailing slash from the homepage canonical tag).
    url: buildAbsoluteUrl(path),
    lastModified: latestPublishedAt,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.5,
  }));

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

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
