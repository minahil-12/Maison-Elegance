import fs from "node:fs";
import path from "node:path";
import { INITIAL_CMS_DATA } from "./seed-data";
import type {
  Article,
  CMSDatabase,
  Category,
  SiteSettings,
  SubmissionRecord,
} from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const CMS_FILE_PATH = path.join(CONTENT_DIR, "cms-data.json");
const SUBMISSIONS_FILE_PATH = path.join(CONTENT_DIR, "submissions.json");

function ensureContentDir() {
  if (!fs.existsSync(CONTENT_DIR)) {
    fs.mkdirSync(CONTENT_DIR, { recursive: true });
  }
}

// AdSense publisher IDs look like ca-pub-1234567890123456. Anything
// else (a bare pub- ID, a slot ID, a placeholder) is ignored so a
// mistyped env value can never load a broken ad script or meta tag.
const ADSENSE_CLIENT_ID_RE = /^ca-pub-\d{10,20}$/;

function mergeEnvIntoSettings(settings: SiteSettings): SiteSettings {
  const provider = process.env.NEWSLETTER_PROVIDER?.trim().toLowerCase();
  const hasProvider = Boolean(
    (provider === "resend" &&
      process.env.RESEND_API_KEY &&
      process.env.RESEND_AUDIENCE_ID) ||
      (provider === "mailerlite" && process.env.MAILERLITE_API_KEY) ||
      (provider === "buttondown" && process.env.BUTTONDOWN_API_KEY) ||
      (provider === "mailchimp" &&
        process.env.MAILCHIMP_API_KEY &&
        process.env.MAILCHIMP_AUDIENCE_ID) ||
      ((provider === "convertkit" || provider === "kit") &&
        (process.env.KIT_API_KEY || process.env.CONVERTKIT_API_KEY) &&
        (process.env.KIT_FORM_ID || process.env.CONVERTKIT_FORM_ID)) ||
      (provider === "webhook" && process.env.NEWSLETTER_WEBHOOK_URL)
  );

  return {
    ...settings,
    contactEmail:
      process.env.CONTACT_EMAIL?.trim() || settings.contactEmail,
    pinterestDomainVerification:
      process.env.NEXT_PUBLIC_PINTEREST_VERIFICATION?.trim() ||
      settings.pinterestDomainVerification,
    googleSiteVerification:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
      settings.googleSiteVerification,
    ga4MeasurementId:
      process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() ||
      settings.ga4MeasurementId,
    plausibleDomain:
      process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim() ||
      settings.plausibleDomain,
    adsenseClientId: ADSENSE_CLIENT_ID_RE.test(
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ||
        settings.adsenseClientId ||
        ""
    )
      ? process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ||
        settings.adsenseClientId
      : "",
    // NEXT_PUBLIC_ADSENSE_ENABLED=false forces ads off even when the
    // CMS settings enable them; "true" forces them on; unset defers
    // to the CMS setting.
    adsenseEnabled:
      process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true"
        ? true
        : process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "false"
          ? false
          : settings.adsenseEnabled,
    newsletterProviderConfigured: hasProvider,
  };
}

// Parsed-CMS memo: cms-data.json is ~1 MB and readCMSDatabase is
// called by layout + page + generateMetadata on every render.
// Cache the parsed object keyed by file mtime+size; any admin
// write changes both and invalidates naturally. Callers receive a
// fresh top-level object each call (as before), so admin code that
// reassigns db.articles / db.siteSettings cannot poison the cache.
let cmsParseCache: { key: string; parsed: CMSDatabase } | null = null;

function parseCMSFile(): CMSDatabase {
  const stat = fs.statSync(CMS_FILE_PATH);
  const key = `${stat.mtimeMs}:${stat.size}`;
  if (cmsParseCache?.key === key) return cmsParseCache.parsed;
  const parsed = JSON.parse(
    fs.readFileSync(CMS_FILE_PATH, "utf-8")
  ) as CMSDatabase;
  cmsParseCache = { key, parsed };
  return parsed;
}

export function readCMSDatabase(): CMSDatabase {
  try {
    ensureContentDir();
    if (!fs.existsSync(CMS_FILE_PATH)) {
      fs.writeFileSync(
        CMS_FILE_PATH,
        JSON.stringify(INITIAL_CMS_DATA, null, 2),
        "utf-8"
      );
      return {
        ...INITIAL_CMS_DATA,
        siteSettings: mergeEnvIntoSettings(INITIAL_CMS_DATA.siteSettings),
      };
    }

    const parsed = parseCMSFile();
    return {
      ...INITIAL_CMS_DATA,
      ...parsed,
      siteSettings: mergeEnvIntoSettings({
        ...INITIAL_CMS_DATA.siteSettings,
        ...(parsed.siteSettings ?? {}),
        adSlots: {
          ...INITIAL_CMS_DATA.siteSettings.adSlots,
          ...(parsed.siteSettings?.adSlots ?? {}),
        },
      }),
    };
  } catch {
    return {
      ...INITIAL_CMS_DATA,
      siteSettings: mergeEnvIntoSettings(INITIAL_CMS_DATA.siteSettings),
    };
  }
}

export function writeCMSDatabase(nextDb: CMSDatabase): {
  ok: boolean;
  error?: string;
} {
  try {
    ensureContentDir();
    const tmpPath = `${CMS_FILE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), "utf-8");
    fs.renameSync(tmpPath, CMS_FILE_PATH);
    cmsParseCache = null;
    return { ok: true };
  } catch (err) {
    // Admin mutations happen on the cached object before writing;
    // if the write fails, drop the cache so the next read reparses
    // the untouched file instead of serving the failed edit.
    cmsParseCache = null;
    const message =
      err instanceof Error ? err.message : "Failed to persist CMS data";
    return {
      ok: false,
      error: `${message}. On read-only serverless hosting (Vercel), configure Sanity CMS or database persistence for live browser writes.`,
    };
  }
}

export function getPublishedArticles(db = readCMSDatabase()): Article[] {
  const now = Date.now();
  return db.articles
    .filter((a) => {
      if (a.status === "published") {
        return new Date(a.publishedAt).getTime() <= now;
      }
      if (a.status === "scheduled" && a.scheduledFor) {
        return new Date(a.scheduledFor).getTime() <= now;
      }
      return false;
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function getArticleBySlug(
  slug: string,
  includeDrafts = false,
  db = readCMSDatabase()
): Article | undefined {
  const article = db.articles.find((a) => a.slug === slug);
  if (!article) return undefined;
  if (includeDrafts) return article;
  return getPublishedArticles(db).find((a) => a.slug === slug);
}

export function getCategoryBySlug(
  slug: string,
  db = readCMSDatabase()
): Category | undefined {
  return db.categories.find((c) => c.slug === slug);
}

export function getPublishedArticlesByCategory(
  categorySlug: string,
  db = readCMSDatabase()
): Article[] {
  return getPublishedArticles(db).filter(
    (a) => a.categorySlug === categorySlug
  );
}

export function searchPublishedContent(
  query: string,
  categoryFilter?: string,
  db = readCMSDatabase()
) {
  const q = query.trim().toLowerCase();
  const published = getPublishedArticles(db);

  const matchingArticles = published.filter((article) => {
    if (categoryFilter && article.categorySlug !== categoryFilter) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      article.title,
      article.subtitle ?? "",
      article.excerpt,
      article.categoryName,
      article.seo.focusKeyword,
      ...article.seo.secondaryKeywords,
      ...article.sections.map((s) => `${s.heading} ${s.body.join(" ")}`),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const matchingCategories = db.categories.filter((cat) => {
    if (categoryFilter && cat.slug !== categoryFilter) return false;
    if (!q) return false;
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.intro.toLowerCase().includes(q)
    );
  });

  const matchingPalettes = db.colourPalettes.filter((pal) => {
    if (!q) return false;
    return (
      pal.name.toLowerCase().includes(q) ||
      pal.description.toLowerCase().includes(q) ||
      pal.swatches.some((s) => s.name.toLowerCase().includes(q))
    );
  });

  return {
    articles: matchingArticles,
    categories: matchingCategories,
    palettes: matchingPalettes,
  };
}

export function readSubmissions(): SubmissionRecord[] {
  try {
    ensureContentDir();
    if (!fs.existsSync(SUBMISSIONS_FILE_PATH)) return [];
    const raw = fs.readFileSync(SUBMISSIONS_FILE_PATH, "utf-8");
    return JSON.parse(raw) as SubmissionRecord[];
  } catch {
    return [];
  }
}

export function appendSubmission(record: SubmissionRecord): boolean {
  try {
    ensureContentDir();
    const existing = readSubmissions();
    existing.unshift(record);
    fs.writeFileSync(
      SUBMISSIONS_FILE_PATH,
      JSON.stringify(existing.slice(0, 500), null, 2),
      "utf-8"
    );
    return true;
  } catch {
    return false;
  }
}
