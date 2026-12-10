import type { MetadataRoute } from "next";
import {
  getPublishedArticles,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const db = readCMSDatabase();
  const publishedArticles = getPublishedArticles(db);

  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/editorial-policy",
    "/privacy-policy",
    "/cookie-policy",
    "/terms-of-use",
    "/affiliate-disclosure",
  ].map((path) => ({
    url: buildAbsoluteUrl(path || "/"),
    lastModified: new Date(),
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
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const articleRoutes = publishedArticles.map((art) => ({
    url: buildAbsoluteUrl(`/articles/${art.slug}`),
    lastModified: new Date(art.updatedAt || art.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
