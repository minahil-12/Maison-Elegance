import type { Article } from "./cms/types";

// Canonical domain (17 Dec 2026): maisonelegance.art is connected in
// Vercel with SSL, www redirects to apex, and every canonical, sitemap,
// robots, Open Graph, JSON-LD and Pinterest destination URL derives from
// this base. NEXT_PUBLIC_SITE_URL in Vercel must match it (or be unset).
export const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://maisonelegance.art";

export function buildAbsoluteUrl(pathOrUrl: string): string {
  // Homepage is always the bare origin (no trailing slash), matching
  // the canonical, sitemap and og:url — breadcrumbs included.
  if (!pathOrUrl || pathOrUrl === "/") return SITE_BASE_URL;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_BASE_URL}${normalized}`;
}

export function buildPinterestUtmUrl({
  destinationPath,
  utmCampaign,
  utmContent,
}: {
  destinationPath: string;
  utmCampaign?: string;
  utmContent?: string;
}): string {
  const base = buildAbsoluteUrl(destinationPath);
  const [cleanBase, hash] = base.split("#");
  const url = new URL(cleanBase);
  url.searchParams.set("utm_source", "pinterest");
  url.searchParams.set("utm_medium", "organic");
  if (utmCampaign) url.searchParams.set("utm_campaign", utmCampaign);
  if (utmContent) url.searchParams.set("utm_content", utmContent);
  return hash ? `${url.toString()}#${hash}` : url.toString();
}

export function buildPinterestSaveIntentUrl({
  imageUrl,
  destinationPath,
  description,
  utmCampaign,
  utmContent,
}: {
  imageUrl: string;
  destinationPath: string;
  description: string;
  utmCampaign?: string;
  utmContent?: string;
}): string {
  const targetUrl = buildPinterestUtmUrl({
    destinationPath,
    utmCampaign,
    utmContent,
  });
  const mediaUrl = buildAbsoluteUrl(imageUrl);
  const pinUrl = new URL("https://www.pinterest.com/pin/create/button/");
  pinUrl.searchParams.set("url", targetUrl);
  pinUrl.searchParams.set("media", mediaUrl);
  pinUrl.searchParams.set("description", description);
  return pinUrl.toString();
}

export function exportPinterestCsv(articles: Article[]): string {
  const headers = [
    "Article Title",
    "Status",
    "Pin Title",
    "Pin Description",
    "Alt Text",
    "Target Board",
    "Keywords",
    "Image URL",
    "Destination URL (with UTM)",
    "Canonical URL",
    "Pin Status",
    "Published Pin URL",
  ];

  const escapeCsv = (val: string) => {
    const clean = (val || "").replace(/"/g, '""');
    return `"${clean}"`;
  };

  const rows = articles.map((a) => {
    const utmDest = buildPinterestUtmUrl({
      destinationPath: a.pinterest.destinationPath || `/articles/${a.slug}`,
      utmCampaign: a.pinterest.utmCampaign,
      utmContent: a.pinterest.utmContent,
    });
    const canonical = buildAbsoluteUrl(`/articles/${a.slug}`);
    const image = a.pinterest.imageUrl
      ? buildAbsoluteUrl(a.pinterest.imageUrl)
      : "";

    return [
      a.title,
      a.status,
      a.pinterest.pinTitle,
      a.pinterest.pinDescription,
      a.pinterest.altText,
      a.pinterest.targetBoard,
      a.pinterest.keywords.join(", "),
      image,
      utmDest,
      canonical,
      a.pinterest.status,
      a.pinterest.pinUrl || "",
    ]
      .map(escapeCsv)
      .join(",");
  });

  return [headers.map(escapeCsv).join(","), ...rows].join("\n");
}
