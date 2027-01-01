"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { buildPinterestUtmUrl } from "@/lib/pinterest";
import type {
  AffiliateRecommendation,
  Article,
  ArticleSection,
  ArticleStatus,
  CMSDatabase,
  Category,
  ImageSourceType,
  InteriorGalleryItem,
  SiteSettings,
  SubmissionRecord,
} from "@/lib/cms/types";

interface AdminDashboardProps {
  initialDb: CMSDatabase;
  initialSubmissions: SubmissionRecord[];
  isUsingDefaultPassword: boolean;
}

type AdminTab =
  | "articles"
  | "pinterest"
  | "categories"
  | "media"
  | "monetisation"
  | "settings";


/* ---- AEO / editorial validation (warnings only, never blocks save) ---- */

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text: string): number {
  const cleaned = text
    .replace(/\[[^\]]+\]\([^)]+\)/g, "link")
    .replace(/\b(e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|St)\./gi, "$1")
    .replace(/(\d)\.(\d)/g, "$1$2")
    .trim();
  if (!cleaned) return 0;
  const terminators = cleaned.match(/[.!?]+(?=\s|$|["')\]])/g);
  return terminators ? terminators.length : 1;
}

/**
 * Non-blocking AEO/SEO warnings for the article editor:
 * quickAnswer 40-60 words, meta title 50-60 chars, meta description
 * 140-160 chars, FAQ 4-5 items, paragraphs of at most 3 sentences,
 * plus structural checks on comparisonTable / getTheLook.
 */
function getArticleAeoWarnings(article: Article): string[] {
  const warnings: string[] = [];

  const quickWords = countWords(article.quickAnswer || "");
  if (!article.quickAnswer?.trim()) {
    warnings.push(
      "Quick Answer is missing — add a 40-60 word direct answer for AEO/speakable."
    );
  } else if (quickWords < 40 || quickWords > 60) {
    warnings.push(
      `Quick Answer is ${quickWords} words — aim for 40-60 words.`
    );
  }

  const metaTitleLen = article.seo.metaTitle.trim().length;
  if (metaTitleLen === 0) {
    warnings.push("Meta title is empty — aim for 50-60 characters.");
  } else if (metaTitleLen < 50 || metaTitleLen > 60) {
    warnings.push(
      `Meta title is ${metaTitleLen} characters — aim for 50-60.`
    );
  }
  const metaDescLen = article.seo.metaDescription.trim().length;
  if (metaDescLen === 0) {
    warnings.push("Meta description is empty — aim for 140-160 characters.");
  } else if (metaDescLen < 140 || metaDescLen > 160) {
    warnings.push(
      `Meta description is ${metaDescLen} characters — aim for 140-160.`
    );
  }

  const faqCount = (article.faq || []).filter(
    (item) => item.question.trim() && item.answer.trim()
  ).length;
  if (faqCount < 4 || faqCount > 5) {
    warnings.push(`FAQ has ${faqCount} complete items — aim for 4-5.`);
  }

  const table = article.comparisonTable;
  if (table && (table.columns.length > 0 || table.rows.length > 0)) {
    if (table.columns.filter((c) => c.trim()).length < 2) {
      warnings.push("Comparison table needs at least 2 columns.");
    }
    if (table.rows.length === 0) {
      warnings.push("Comparison table has columns but no rows.");
    }
    table.rows.forEach((row, i) => {
      if (row.length !== table.columns.length) {
        warnings.push(
          `Comparison table row ${i + 1} has ${row.length} cells for ${table.columns.length} columns.`
        );
      } else if (row.some((cell) => !cell.trim())) {
        warnings.push(`Comparison table row ${i + 1} has an empty cell.`);
      }
    });
  }

  (article.getTheLook?.items || []).forEach((item, i) => {
    if (!item.label.trim() || !item.text.trim()) {
      warnings.push(`Get the Look item ${i + 1} needs both a label and text.`);
    }
    const href = item.href?.trim();
    if (href && !href.startsWith("/") && !href.startsWith("https://")) {
      warnings.push(
        `Get the Look item ${i + 1} href should be an internal path ("/…") or an https:// URL.`
      );
    }
  });

  const longParagraphs: string[] = [];
  const checkParagraph = (where: string, text: string) => {
    const sentences = countSentences(text);
    if (sentences > 3) {
      longParagraphs.push(`${where} (${sentences} sentences)`);
    }
  };
  article.intro.forEach((para, i) =>
    checkParagraph(`Intro paragraph ${i + 1}`, para)
  );
  article.sections.forEach((sec) =>
    sec.body.forEach((para, i) =>
      checkParagraph(`"${sec.heading}" paragraph ${i + 1}`, para)
    )
  );
  longParagraphs.slice(0, 6).forEach((where) =>
    warnings.push(`Paragraph over 3 sentences: ${where} — consider splitting.`)
  );
  if (longParagraphs.length > 6) {
    warnings.push(
      `…and ${longParagraphs.length - 6} more paragraphs over 3 sentences.`
    );
  }

  return warnings;
}

function createBlankArticle(categories: Category[]): Article {
  const firstCat = categories[0];
  const now = new Date().toISOString();
  const id = `art-${Date.now()}`;
  return {
    id,
    slug: `new-editorial-story-${Date.now()}`,
    title: "Untitled Interior Design Feature",
    subtitle: "",
    excerpt: "Concise editorial summary for readers and search previews.",
    categorySlug: firstCat?.slug || "luxury-living-rooms",
    categoryName: firstCat?.name || "Luxury Living Room Ideas",
    authorId: "editorial-team",
    status: "draft",
    featured: false,
    isMaisonEdit: false,
    isDiningCollection: false,
    isLuxuryForLess: false,
    heroImage: "",
    heroImageAlt: "",
    heroImageCaption: "",
    heroImageSourceType: "owner_supplied",
    readingTimeMinutes: 6,
    publishedAt: now,
    updatedAt: now,
    intro: ["Opening editorial paragraph introducing the interior theme."],
    sections: [
      {
        id: `sec-${Date.now()}`,
        heading: "1. Architectural Proportion & Materiality",
        body: ["Explain the furniture, natural stone, and lighting choices."],
      },
    ],
    relatedArticleSlugs: [],
    affiliateIds: [],
    seo: {
      metaTitle: "",
      metaDescription: "",
      focusKeyword: "",
      secondaryKeywords: [],
    },
    pinterest: {
      pinTitle: "",
      pinDescription: "",
      altText: "",
      targetBoard: "Luxury Home Decor",
      keywords: [],
      imageUrl: "",
      destinationPath: "",
      utmCampaign: "editorial",
      utmContent: "new_pin",
      status: "ready",
    },
  };
}

export function AdminDashboard({
  initialDb,
  initialSubmissions,
  isUsingDefaultPassword,
}: AdminDashboardProps) {
  const router = useRouter();
  const [db, setDb] = useState<CMSDatabase>(initialDb);
  const [activeTab, setActiveTab] = useState<AdminTab>("articles");
  const [statusFilter, setStatusFilter] = useState<"all" | ArticleStatus>("all");
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(
    initialDb.siteSettings
  );
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const aeoWarnings = editingArticle
    ? getArticleAeoWarnings(editingArticle)
    : [];
  const [uploading, setUploading] = useState(false);

  // Affiliate quick creator state
  const [newAff, setNewAff] = useState<AffiliateRecommendation>({
    id: "",
    title: "",
    retailer: "",
    category: "Lighting",
    description: "",
    affiliateUrl: "",
    relAttribute: "sponsored noopener noreferrer",
    enabled: true,
  });

  function notify(ok: boolean, text: string) {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 4000);
  }

  function copyValue(key: string, value: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  }

  async function mutateCMS(action: string, payload: unknown, successText: string) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    const data = (await res.json()) as {
      ok: boolean;
      db?: CMSDatabase;
      message?: string;
    };
    if (res.ok && data.ok && data.db) {
      setDb(data.db);
      setSettingsDraft(data.db.siteSettings);
      notify(true, successText);
      return true;
    }
    notify(false, data.message || "Could not save changes.");
    return false;
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    onDone?: (url: string) => void
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      fd.append("sourceType", "owner_supplied");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        asset?: CMSDatabase["imageAssets"][number];
        message?: string;
      };
      if (res.ok && data.ok && data.url && data.asset) {
        setDb((prev) => ({
          ...prev,
          imageAssets: [data.asset!, ...prev.imageAssets],
        }));
        notify(true, `Uploaded ${data.url}`);
        onDone?.(data.url);
      } else {
        notify(false, data.message || "Image upload failed.");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const filteredArticles =
    statusFilter === "all"
      ? db.articles
      : db.articles.filter((a) => a.status === statusFilter);

  const counts = {
    all: db.articles.length,
    published: db.articles.filter((a) => a.status === "published").length,
    review: db.articles.filter((a) => a.status === "review").length,
    scheduled: db.articles.filter((a) => a.status === "scheduled").length,
    draft: db.articles.filter((a) => a.status === "draft").length,
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] pb-20">
      {/* Top CMS Bar */}
      <div className="border-b border-[#D2C0A8] bg-[#49392E] text-[#F8F5EE]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="editorial-label text-[#C2A77D]">
              Editorial Publishing Studio
            </p>
            <h1 className="font-headline text-2xl text-[#FFFFFF]">
              Maison Élégance CMS
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[#C2A77D]/60 px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#242220]"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#D2C0A8]/50 px-4 py-2 text-[11px] tracking-[0.14em] uppercase hover:bg-[#242220]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {isUsingDefaultPassword && (
          <div className="mb-6 border border-[#C2A77D] bg-[#EDE5D8] px-5 py-3 text-xs text-[#49392E]">
            <strong>Security Reminder:</strong> Set{" "}
            <code>CMS_ADMIN_PASSWORD</code> and <code>CMS_SESSION_SECRET</code>{" "}
            in your environment variables before deploying to production.
          </div>
        )}

        {toast && (
          <div
            role="status"
            className={`mb-6 border px-5 py-3 text-xs ${
              toast.ok
                ? "border-[#C2A77D] bg-[#EDE5D8] text-[#242220]"
                : "border-[#7A6350] bg-[#FFFFFF] text-[#49392E]"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Primary Tab Bar */}
        <div className="flex flex-wrap gap-2 border-b border-[#D2C0A8] pb-4">
          {(
            [
              ["articles", `Articles (${db.articles.length})`],
              ["pinterest", "Pinterest Publishing & CSV"],
              ["categories", `Categories & Galleries (${db.categories.length})`],
              ["media", `Media Library (${db.imageAssets.length})`],
              ["monetisation", "Monetisation & Affiliates"],
              ["settings", "Settings & Inbox"],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => {
                setActiveTab(tabKey);
                setEditingArticle(null);
              }}
              className={`border px-4 py-2.5 text-[11px] tracking-[0.14em] uppercase transition-colors ${
                activeTab === tabKey
                  ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                  : "border-[#D2C0A8] bg-[#FFFFFF] text-[#49392E] hover:border-[#C2A77D]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ===================================================================
            TAB 1: ARTICLES & WORKFLOW (DRAFT -> REVIEW -> PUBLISH)
        ==================================================================== */}
        {activeTab === "articles" && !editingArticle && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["all", `All (${counts.all})`],
                    ["published", `Published (${counts.published})`],
                    ["review", `In Review (${counts.review})`],
                    ["scheduled", `Scheduled (${counts.scheduled})`],
                    ["draft", `Drafts (${counts.draft})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`border px-3.5 py-1.5 text-[11px] tracking-[0.12em] uppercase ${
                      statusFilter === key
                        ? "border-[#49392E] bg-[#EDE5D8] text-[#242220]"
                        : "border-[#D2C0A8] bg-[#FFFFFF] text-[#7A6350]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setEditingArticle(createBlankArticle(db.categories))}
                className="inline-flex items-center gap-2 border border-[#49392E] bg-[#49392E] px-5 py-2.5 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Article</span>
              </button>
            </div>

            <div className="mt-6 overflow-x-auto border border-[#D2C0A8] bg-[#FFFFFF]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#D2C0A8] bg-[#EDE5D8]/60 text-[11px] tracking-[0.14em] text-[#7A6350] uppercase">
                  <tr>
                    <th className="px-4 py-3">Article</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Hero Image</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D2C0A8]/60">
                  {filteredArticles.map((art) => (
                    <tr key={art.id} className="hover:bg-[#F8F5EE]/70">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#242220]">
                          {art.title}
                        </p>
                        <p className="text-xs text-[#7A6350]">/{art.slug}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#49392E]">
                        {art.categoryName}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block border px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase ${
                            art.status === "published"
                              ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                              : art.status === "review"
                                ? "border-[#C2A77D] bg-[#EDE5D8] text-[#49392E]"
                                : "border-[#D2C0A8] bg-[#F8F5EE] text-[#7A6350]"
                          }`}
                        >
                          {art.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#7A6350]">
                        {art.heroImage ? "Attached" : "Needs image"}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/preview/articles/${art.slug}`}
                            target="_blank"
                            className="border border-[#D2C0A8] px-3 py-1.5 text-[11px] uppercase hover:border-[#49392E]"
                          >
                            Preview
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEditingArticle(art)}
                            className="border border-[#49392E] bg-[#49392E] px-3 py-1.5 text-[11px] text-[#F8F5EE] uppercase hover:bg-[#242220]"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ARTICLE EDITOR */}
        {activeTab === "articles" && editingArticle && (
          <div className="mt-8 space-y-8 border border-[#D2C0A8] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2C0A8] pb-4">
              <div>
                <p className="editorial-label text-[#7A6350]">
                  Article Editor · {editingArticle.status}
                </p>
                <h2 className="mt-1 font-headline text-2xl text-[#242220]">
                  {editingArticle.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/preview/articles/${editingArticle.slug}`}
                  target="_blank"
                  className="border border-[#D2C0A8] px-4 py-2 text-[11px] uppercase hover:border-[#49392E]"
                >
                  Preview
                </Link>
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="border border-[#D2C0A8] px-4 py-2 text-[11px] uppercase hover:border-[#49392E]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await mutateCMS(
                      "upsert_article",
                      editingArticle,
                      "Article saved to CMS."
                    );
                    if (ok) setEditingArticle(null);
                  }}
                  className="border border-[#49392E] bg-[#49392E] px-5 py-2 text-[11px] text-[#F8F5EE] uppercase hover:bg-[#242220]"
                >
                  Save Article
                </button>
              </div>
            </div>

            {aeoWarnings.length > 0 && (
              <div
                role="status"
                className="border border-[#C2A77D] bg-[#EDE5D8]/60 p-5"
              >
                <p className="editorial-label text-[#7A6350]">
                  AEO / SEO Warnings ({aeoWarnings.length}) — guidance only,
                  saving is not blocked
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#49392E]">
                  {aeoWarnings.map((warning, idx) => (
                    <li key={idx}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Workflow Status & Core Fields */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Title
                </label>
                <input
                  type="text"
                  value={editingArticle.title}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, title: e.target.value })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="editorial-label block text-[#7A6350]">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={editingArticle.slug}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, "-"),
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Category
                </label>
                <select
                  value={editingArticle.categorySlug}
                  onChange={(e) => {
                    const cat = db.categories.find(
                      (c) => c.slug === e.target.value
                    );
                    setEditingArticle({
                      ...editingArticle,
                      categorySlug: e.target.value,
                      categoryName: cat?.name || e.target.value,
                    });
                  }}
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2.5 text-sm"
                >
                  {db.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Workflow Status (Owner Approval Required for Published)
                </label>
                <select
                  value={editingArticle.status}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      status: e.target.value as ArticleStatus,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2.5 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="review">Ready for Owner Review</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published (Live)</option>
                </select>
              </div>
            </div>

            {editingArticle.status === "scheduled" && (
              <div className="max-w-xs">
                <label className="editorial-label block text-[#7A6350]">
                  Schedule Publish Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={editingArticle.scheduledFor?.slice(0, 16) || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      scheduledFor: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : undefined,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2.5 text-sm"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-6 text-xs text-[#49392E]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingArticle.featured}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      featured: e.target.checked,
                    })
                  }
                />
                Featured Article
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editingArticle.isMaisonEdit)}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      isMaisonEdit: e.target.checked,
                    })
                  }
                />
                Show in &ldquo;The Maison Edit&rdquo;
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editingArticle.isLuxuryForLess)}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      isLuxuryForLess: e.target.checked,
                    })
                  }
                />
                Luxury for Less Collection
              </label>
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Excerpt
              </label>
              <textarea
                rows={2}
                value={editingArticle.excerpt}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    excerpt: e.target.value,
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            {/* Hero Image & Upload */}
            <div className="grid grid-cols-1 gap-4 border border-[#D2C0A8]/80 bg-[#F8F5EE]/70 p-5 md:grid-cols-2">
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Hero Image Path / URL (2:3 vertical preferred)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={editingArticle.heroImage}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        heroImage: e.target.value,
                      })
                    }
                    placeholder="/images/editorial/..."
                    className="w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[#49392E] bg-[#49392E] px-3 py-2 text-[11px] text-[#F8F5EE] uppercase">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? "..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e, (url) =>
                          setEditingArticle((prev) =>
                            prev ? { ...prev, heroImage: url } : prev
                          )
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Hero Image Alt Text
                </label>
                <input
                  type="text"
                  value={editingArticle.heroImageAlt}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      heroImageAlt: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Image Source Attribution
                </label>
                <select
                  value={editingArticle.heroImageSourceType}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      heroImageSourceType: e.target.value as ImageSourceType,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm"
                >
                  <option value="owner_supplied">Owner-Supplied Original</option>
                  <option value="licensed_cc0">Properly Licensed</option>
                  <option value="conceptual_ai">
                    Conceptual Interior Visualisation (AI)
                  </option>
                </select>
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Caption
                </label>
                <input
                  type="text"
                  value={editingArticle.heroImageCaption || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      heroImageCaption: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Intro & Sections */}
            <div>
              <label className="editorial-label block text-[#7A6350]">
                Introduction Paragraphs (one paragraph per line)
              </label>
              <textarea
                rows={4}
                value={editingArticle.intro.join("\n\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    intro: e.target.value
                      .split(/\n\s*\n/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            {/* AEO: Quick Answer, comparison table, Get the Look.
                Pipe-separated line formats match the palette/FAQ
                fields below; cell/label/text values therefore
                cannot contain "|" when edited here (JSON backfill
                has no such limit). Clearing a block removes the
                optional field from the saved article entirely. */}
            <div className="space-y-5 border border-[#C2A77D]/80 bg-[#EDE5D8]/40 p-5">
              <p className="editorial-label text-[#7A6350]">
                AEO — Quick Answer, Comparison Table &amp; Get the Look
                (all optional)
              </p>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Quick Answer (40-60 words, shown under the H1;{" "}
                  {countWords(editingArticle.quickAnswer || "")} words)
                </label>
                <textarea
                  rows={3}
                  value={editingArticle.quickAnswer || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      quickAnswer: e.target.value || undefined,
                    })
                  }
                  placeholder="Direct 40-60 word answer to the question this article solves."
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Comparison Table Title (optional)
                </label>
                <input
                  type="text"
                  value={editingArticle.comparisonTable?.title || ""}
                  onChange={(e) => {
                    const prev = editingArticle.comparisonTable;
                    const next = {
                      title: e.target.value || undefined,
                      columns: prev?.columns || [],
                      rows: prev?.rows || [],
                    };
                    setEditingArticle({
                      ...editingArticle,
                      comparisonTable:
                        next.title || next.columns.length || next.rows.length
                          ? next
                          : undefined,
                    });
                  }}
                  placeholder="e.g. Marble vs. Quartz vs. Travertine"
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Comparison Columns (pipe-separated, at least 2)
                </label>
                <input
                  type="text"
                  value={(editingArticle.comparisonTable?.columns || []).join(
                    " | "
                  )}
                  onChange={(e) => {
                    const prev = editingArticle.comparisonTable;
                    const next = {
                      title: prev?.title,
                      columns: e.target.value
                        .split("|")
                        .map((c) => c.trim())
                        .filter(Boolean),
                      rows: prev?.rows || [],
                    };
                    setEditingArticle({
                      ...editingArticle,
                      comparisonTable:
                        next.title || next.columns.length || next.rows.length
                          ? next
                          : undefined,
                    });
                  }}
                  placeholder="Element | Option A | Option B"
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Comparison Rows (one row per line, cells pipe-separated,
                  one cell per column)
                </label>
                <textarea
                  rows={4}
                  value={(editingArticle.comparisonTable?.rows || [])
                    .map((row) => row.join(" | "))
                    .join("\n")}
                  onChange={(e) => {
                    const prev = editingArticle.comparisonTable;
                    const next = {
                      title: prev?.title,
                      columns: prev?.columns || [],
                      rows: e.target.value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line) =>
                          line.split("|").map((cell) => cell.trim())
                        ),
                    };
                    setEditingArticle({
                      ...editingArticle,
                      comparisonTable:
                        next.title || next.columns.length || next.rows.length
                          ? next
                          : undefined,
                    });
                  }}
                  placeholder={"Finish | Matte | Gloss\nCare | Seal yearly | Wipe clean"}
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Get the Look Title (optional)
                </label>
                <input
                  type="text"
                  value={editingArticle.getTheLook?.title || ""}
                  onChange={(e) => {
                    const prev = editingArticle.getTheLook;
                    const next = {
                      title: e.target.value || undefined,
                      items: prev?.items || [],
                    };
                    setEditingArticle({
                      ...editingArticle,
                      getTheLook:
                        next.title || next.items.length ? next : undefined,
                    });
                  }}
                  placeholder="e.g. Recreate This Look"
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
              <div>
                <label className="editorial-label block text-[#7A6350]">
                  Get the Look Items (one per line: Label | Text | /optional-internal-link)
                </label>
                <textarea
                  rows={4}
                  value={(editingArticle.getTheLook?.items || [])
                    .map(
                      (item) =>
                        `${item.label} | ${item.text}${item.href ? ` | ${item.href}` : ""}`
                    )
                    .join("\n")}
                  onChange={(e) => {
                    const prev = editingArticle.getTheLook;
                    const items = e.target.value
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean)
                      .map((line) => {
                        const [label = "", text = "", href = ""] = line
                          .split("|")
                          .map((part) => part.trim());
                        return href
                          ? { label, text, href }
                          : { label, text };
                      });
                    const next = { title: prev?.title, items };
                    setEditingArticle({
                      ...editingArticle,
                      getTheLook:
                        next.title || next.items.length ? next : undefined,
                    });
                  }}
                  placeholder="Linen curtains | Floor-length, hung high to lift the ceiling. | /articles/..."
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Key Points / Key Takeaways (one point per line)
              </label>
              <textarea
                rows={5}
                value={(editingArticle.keyTakeaways || []).join("\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    keyTakeaways: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Designer&apos;s Pro Tips Subtitle (optional, defaults to
                &ldquo;Styling Secrets From the Studio&rdquo;)
              </label>
              <input
                type="text"
                value={editingArticle.designerTipsSubtitle || ""}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    designerTipsSubtitle: e.target.value,
                  })
                }
                placeholder="Styling Secrets From the Studio"
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Designer&apos;s Pro Tips (one tip per line, optional)
              </label>
              <textarea
                rows={4}
                value={(editingArticle.designerTips || []).join("\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    designerTips: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Palette &amp; Material Pairings (one per line: Name | Palette |
                Materials | Note | #hex,#hex)
              </label>
              <textarea
                rows={4}
                value={(editingArticle.palettePairings || [])
                  .map(
                    (x) =>
                      `${x.name} | ${x.palette} | ${x.materials} | ${x.note} | ${(x.swatches || []).join(",")}`
                  )
                  .join("\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    palettePairings: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((line) => {
                        const [name = "", palette = "", materials = "", note = "", sw = ""] =
                          line.split("|").map((s) => s.trim());
                        return {
                          name,
                          palette,
                          materials,
                          note,
                          swatches: sw
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                      }),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                Budget vs. Luxury (one per line: Element | Budget | Luxury)
              </label>
              <textarea
                rows={4}
                value={(editingArticle.budgetVsLuxury || [])
                  .map((x) => `${x.element} | ${x.budget} | ${x.luxury}`)
                  .join("\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    budgetVsLuxury: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((line) => {
                        const [element = "", budget = "", luxury = ""] = line
                          .split("|")
                          .map((s) => s.trim());
                        return { element, budget, luxury };
                      }),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div>
              <label className="editorial-label block text-[#7A6350]">
                FAQ (one per line: Question | Answer)
              </label>
              <textarea
                rows={4}
                value={(editingArticle.faq || [])
                  .map((x) => `${x.question} | ${x.answer}`)
                  .join("\n")}
                onChange={(e) =>
                  setEditingArticle({
                    ...editingArticle,
                    faq: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((line) => {
                        const i = line.indexOf("|");
                        return i === -1
                          ? { question: line, answer: "" }
                          : {
                              question: line.slice(0, i).trim(),
                              answer: line.slice(i + 1).trim(),
                            };
                      }),
                  })
                }
                className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="editorial-label text-[#7A6350]">
                  Article Sections ({editingArticle.sections.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const nextSec: ArticleSection = {
                      id: `sec-${Date.now()}`,
                      heading: `${editingArticle.sections.length + 1}. New Design Section`,
                      body: ["Add architectural and decorating guidance here."],
                    };
                    setEditingArticle({
                      ...editingArticle,
                      sections: [...editingArticle.sections, nextSec],
                    });
                  }}
                  className="inline-flex items-center gap-1 border border-[#D2C0A8] px-3 py-1.5 text-[11px] uppercase hover:border-[#49392E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Section</span>
                </button>
              </div>

              {editingArticle.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="space-y-3 border border-[#D2C0A8] bg-[#F8F5EE]/50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) => {
                        const copy = [...editingArticle.sections];
                        copy[idx] = { ...sec, heading: e.target.value };
                        setEditingArticle({ ...editingArticle, sections: copy });
                      }}
                      className="w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingArticle({
                          ...editingArticle,
                          sections: editingArticle.sections.filter(
                            (_, i) => i !== idx
                          ),
                        });
                      }}
                      className="p-2 text-[#7A6350] hover:text-[#242220]"
                      title="Remove section"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Section Image URL (optional)"
                      value={sec.imageUrl || ""}
                      onChange={(e) => {
                        const copy = [...editingArticle.sections];
                        copy[idx] = { ...sec, imageUrl: e.target.value };
                        setEditingArticle({ ...editingArticle, sections: copy });
                      }}
                      className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Practical Stylist Advice (optional)"
                      value={sec.practicalAdvice || ""}
                      onChange={(e) => {
                        const copy = [...editingArticle.sections];
                        copy[idx] = { ...sec, practicalAdvice: e.target.value };
                        setEditingArticle({ ...editingArticle, sections: copy });
                      }}
                      className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={sec.body.join("\n\n")}
                    onChange={(e) => {
                      const copy = [...editingArticle.sections];
                      copy[idx] = {
                        ...sec,
                        body: e.target.value
                          .split(/\n\s*\n/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      };
                      setEditingArticle({ ...editingArticle, sections: copy });
                    }}
                    className="w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                  />
                </div>
              ))}
            </div>

            {/* SEO & Pinterest Publishing Metadata */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-3 border border-[#D2C0A8] p-5">
                <p className="editorial-label text-[#7A6350]">SEO Metadata</p>
                <input
                  type="text"
                  placeholder="SEO Meta Title (50-60 characters)"
                  value={editingArticle.seo.metaTitle}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      seo: { ...editingArticle.seo, metaTitle: e.target.value },
                    })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <p className="text-xs text-[#7A6350]">
                  {editingArticle.seo.metaTitle.trim().length} / 50-60
                  characters
                </p>
                <textarea
                  rows={2}
                  placeholder="SEO Meta Description (140-160 characters)"
                  value={editingArticle.seo.metaDescription}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      seo: {
                        ...editingArticle.seo,
                        metaDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
                />
                <p className="text-xs text-[#7A6350]">
                  {editingArticle.seo.metaDescription.trim().length} / 140-160
                  characters
                </p>
                <input
                  type="text"
                  placeholder="Primary Focus Keyword"
                  value={editingArticle.seo.focusKeyword}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      seo: {
                        ...editingArticle.seo,
                        focusKeyword: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-3 border border-[#C2A77D] bg-[#EDE5D8]/40 p-5">
                <p className="editorial-label text-[#49392E]">
                  Pinterest Publishing Panel
                </p>
                <input
                  type="text"
                  placeholder="Pinterest Pin Title"
                  value={editingArticle.pinterest.pinTitle}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      pinterest: {
                        ...editingArticle.pinterest,
                        pinTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Pinterest Pin Description"
                  value={editingArticle.pinterest.pinDescription}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      pinterest: {
                        ...editingArticle.pinterest,
                        pinDescription: e.target.value,
                      },
                    })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#FFFFFF] p-3 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Target Pinterest Board"
                    value={editingArticle.pinterest.targetBoard}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        pinterest: {
                          ...editingArticle.pinterest,
                          targetBoard: e.target.value,
                        },
                      })
                    }
                    className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Published Pin URL (optional)"
                    value={editingArticle.pinterest.pinUrl || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        pinterest: {
                          ...editingArticle.pinterest,
                          pinUrl: e.target.value,
                        },
                      })
                    }
                    className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="utm_campaign"
                    value={editingArticle.pinterest.utmCampaign}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        pinterest: {
                          ...editingArticle.pinterest,
                          utmCampaign: e.target.value,
                        },
                      })
                    }
                    className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="utm_content"
                    value={editingArticle.pinterest.utmContent}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        pinterest: {
                          ...editingArticle.pinterest,
                          utmContent: e.target.value,
                        },
                      })
                    }
                    className="border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between border-t border-[#D2C0A8] pt-4">
              <button
                type="button"
                onClick={async () => {
                  const ok = await mutateCMS(
                    "delete_article",
                    { id: editingArticle.id },
                    "Article deleted."
                  );
                  if (ok) setEditingArticle(null);
                }}
                className="inline-flex items-center gap-1.5 border border-[#7A6350] px-4 py-2 text-[11px] text-[#49392E] uppercase hover:bg-[#EDE5D8]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Article</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await mutateCMS(
                    "upsert_article",
                    editingArticle,
                    "Article saved."
                  );
                  if (ok) setEditingArticle(null);
                }}
                className="border border-[#49392E] bg-[#49392E] px-6 py-2.5 text-[11px] text-[#F8F5EE] uppercase hover:bg-[#242220]"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 2: PINTEREST PUBLISHING WORKFLOW & CSV EXPORT
        ==================================================================== */}
        {activeTab === "pinterest" && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D2C0A8] bg-[#FFFFFF] p-6">
              <div>
                <p className="editorial-label text-[#7A6350]">
                  Pinterest Publishing Desk
                </p>
                <h2 className="mt-1 font-headline text-2xl text-[#242220]">
                  Pin Metadata & Manual Publishing Export
                </h2>
                <p className="mt-1 text-xs text-[#7A6350]">
                  Pins are never auto-published without authorisation. Copy
                  fields below or export the full CSV schedule with clean UTM
                  tracking URLs.
                </p>
              </div>
              <a
                href="/api/admin/pinterest-export"
                className="inline-flex items-center gap-2 border border-[#49392E] bg-[#49392E] px-5 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
              >
                <Download className="h-3.5 w-3.5 text-[#C2A77D]" />
                <span>Export Pins CSV</span>
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {db.articles.map((art) => {
                const pinTitle = art.pinterest.pinTitle || art.title;
                const utmLink = buildPinterestUtmUrl({
                  destinationPath:
                    art.pinterest.destinationPath || `/articles/${art.slug}`,
                  utmCampaign: art.pinterest.utmCampaign,
                  utmContent: art.pinterest.utmContent,
                });
                return (
                  <div
                    key={art.id}
                    className="border border-[#D2C0A8] bg-[#FFFFFF] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D2C0A8]/60 pb-3">
                      <div>
                        <span className="editorial-label text-[#7A6350]">
                          Board: {art.pinterest.targetBoard} · {art.status}
                        </span>
                        <h3 className="mt-1 font-headline text-xl text-[#242220]">
                          {pinTitle}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("articles");
                          setEditingArticle(art);
                        }}
                        className="border border-[#D2C0A8] px-3 py-1.5 text-[11px] uppercase hover:border-[#49392E]"
                      >
                        Edit Pin
                      </button>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#49392E]">
                      {art.pinterest.pinDescription}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyValue(`${art.id}-title`, pinTitle)}
                        className="inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-[11px]"
                      >
                        {copiedKey === `${art.id}-title` ? (
                          <Check className="h-3 w-3 text-[#C2A77D]" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#7A6350]" />
                        )}
                        <span>Copy Pin Title</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          copyValue(`${art.id}-desc`, art.pinterest.pinDescription)
                        }
                        className="inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-[11px]"
                      >
                        {copiedKey === `${art.id}-desc` ? (
                          <Check className="h-3 w-3 text-[#C2A77D]" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#7A6350]" />
                        )}
                        <span>Copy Description</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyValue(`${art.id}-url`, utmLink)}
                        className="inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-[11px]"
                      >
                        {copiedKey === `${art.id}-url` ? (
                          <Check className="h-3 w-3 text-[#C2A77D]" />
                        ) : (
                          <Copy className="h-3 w-3 text-[#7A6350]" />
                        )}
                        <span>Copy UTM Link</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: CATEGORIES & GALLERY SLOTS
        ==================================================================== */}
        {activeTab === "categories" && (
          <div className="mt-8 space-y-10">
            <div>
              <h2 className="font-headline text-2xl text-[#242220]">
                Categories & Indexing Control ({db.categories.length})
              </h2>
              <p className="mt-1 text-xs text-[#7A6350]">
                Toggle indexability or attach hero photography to any category.
                Empty categories remain noindex until ready.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {db.categories.map((cat) => (
                  <div
                    key={cat.slug}
                    className="space-y-3 border border-[#D2C0A8] bg-[#FFFFFF] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline text-lg text-[#242220]">
                        {cat.name}
                      </h3>
                      <label className="flex items-center gap-1.5 text-xs text-[#49392E]">
                        <input
                          type="checkbox"
                          checked={cat.indexable}
                          onChange={(e) =>
                            mutateCMS(
                              "upsert_category",
                              { ...cat, indexable: e.target.checked },
                              `Updated ${cat.name}`
                            )
                          }
                        />
                        Indexable
                      </label>
                    </div>
                    <input
                      type="text"
                      value={cat.heroImage}
                      placeholder="Hero image path e.g. /uploads/..."
                      onChange={(e) => {
                        const updated = db.categories.map((c) =>
                          c.slug === cat.slug
                            ? { ...c, heroImage: e.target.value }
                            : c
                        );
                        setDb({ ...db, categories: updated });
                      }}
                      className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        mutateCMS(
                          "upsert_category",
                          cat,
                          `Saved category ${cat.name}`
                        )
                      }
                      className="border border-[#49392E] bg-[#49392E] px-3.5 py-1.5 text-[11px] text-[#F8F5EE] uppercase"
                    >
                      Save Category
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-headline text-2xl text-[#242220]">
                Gallery Collections (Dining 10 & Pinterest Gallery)
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {db.galleries.map((item: InteriorGalleryItem) => (
                  <div
                    key={item.id}
                    className="space-y-2 border border-[#D2C0A8] bg-[#FFFFFF] p-4"
                  >
                    <p className="editorial-label text-[#7A6350]">
                      {item.collection} · {item.styleTag}
                    </p>
                    <p className="font-headline text-lg text-[#242220]">
                      {item.title}
                    </p>
                    <input
                      type="text"
                      value={item.imageUrl}
                      placeholder="Image URL /uploads/..."
                      onChange={(e) => {
                        const updated = db.galleries.map((g) =>
                          g.id === item.id
                            ? { ...g, imageUrl: e.target.value }
                            : g
                        );
                        setDb({ ...db, galleries: updated });
                      }}
                      className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        mutateCMS(
                          "upsert_gallery_item",
                          item,
                          `Updated gallery item ${item.title}`
                        )
                      }
                      className="border border-[#49392E] bg-[#49392E] px-3.5 py-1.5 text-[11px] text-[#F8F5EE] uppercase"
                    >
                      Save Gallery Item
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 4: MEDIA LIBRARY & UPLOADS
        ==================================================================== */}
        {activeTab === "media" && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D2C0A8] bg-[#FFFFFF] p-6">
              <div>
                <p className="editorial-label text-[#7A6350]">
                  Photography & 2:3 Vertical Pins
                </p>
                <h2 className="mt-1 font-headline text-2xl text-[#242220]">
                  Upload Original Owner Images
                </h2>
                <p className="mt-1 text-xs text-[#7A6350]">
                  Recommended Pinterest dimensions: 1000 × 1500 px (2:3 vertical
                  aspect ratio).
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 border border-[#49392E] bg-[#49392E] px-5 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]">
                <Upload className="h-3.5 w-3.5 text-[#C2A77D]" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {db.imageAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="border border-[#D2C0A8] bg-[#FFFFFF] p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.url}
                    alt={asset.alt}
                    className="aspect-[2/3] w-full bg-[#EDE5D8] object-cover"
                  />
                  <p className="mt-3 text-xs font-medium text-[#242220]">
                    {asset.alt}
                  </p>
                  <p className="mt-1 text-[11px] text-[#7A6350]">
                    {asset.sourceType} · {asset.width}×{asset.height}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyValue(asset.id, asset.url)}
                    className="mt-3 inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-1.5 text-[11px]"
                  >
                    {copiedKey === asset.id ? (
                      <Check className="h-3 w-3 text-[#C2A77D]" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#7A6350]" />
                    )}
                    <span>Copy Path</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 5: MONETISATION & AFFILIATES
        ==================================================================== */}
        {activeTab === "monetisation" && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="space-y-4 border border-[#D2C0A8] bg-[#FFFFFF] p-6">
              <p className="editorial-label text-[#7A6350]">
                Display Advertising
              </p>
              <h2 className="font-headline text-2xl text-[#242220]">
                Google AdSense Placement Controls
              </h2>
              <p className="text-xs leading-relaxed text-[#7A6350]">
                All advertisement slots remain disabled and hidden by default.
                Only enable slots after receiving genuine Google AdSense
                approval and configuring your Publisher ID.
              </p>

              <label className="flex items-center gap-2 text-sm text-[#242220]">
                <input
                  type="checkbox"
                  checked={settingsDraft.adsenseEnabled}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      adsenseEnabled: e.target.checked,
                    })
                  }
                />
                Enable AdSense Globally
              </label>

              <div>
                <label className="editorial-label block text-[#7A6350]">
                  AdSense Client ID (ca-pub-...)
                </label>
                <input
                  type="text"
                  value={settingsDraft.adsenseClientId}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      adsenseClientId: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2 border-t border-[#D2C0A8]/60 pt-4 text-xs">
                {(
                  [
                    ["belowArticleIntro", "Below Article Introduction"],
                    ["betweenArticleSections", "Between Article Sections"],
                    ["desktopSidebar", "Desktop Article Sidebar"],
                    ["afterArticleContent", "After Article Content"],
                    ["betweenHomepageSections", "Between Selected Homepage Sections"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        settingsDraft.adSlots[key] !== false &&
                        settingsDraft.adSlots[key] !== ""
                      }
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          adSlots: {
                            ...settingsDraft.adSlots,
                            [key]: e.target.checked,
                          },
                        })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  mutateCMS(
                    "update_settings",
                    settingsDraft,
                    "Monetisation settings updated."
                  )
                }
                className="border border-[#49392E] bg-[#49392E] px-5 py-2.5 text-[11px] text-[#F8F5EE] uppercase"
              >
                Save Ad Settings
              </button>
            </div>

            <div className="space-y-4 border border-[#D2C0A8] bg-[#FFFFFF] p-6">
              <p className="editorial-label text-[#7A6350]">
                Affiliate Curations
              </p>
              <h2 className="font-headline text-2xl text-[#242220]">
                Add Affiliate Recommendation
              </h2>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Product Title (e.g., Honed Travertine Tray)"
                  value={newAff.title}
                  onChange={(e) =>
                    setNewAff({ ...newAff, title: e.target.value })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Retailer Name"
                  value={newAff.retailer}
                  onChange={(e) =>
                    setNewAff({ ...newAff, retailer: e.target.value })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  placeholder="Affiliate URL (https://...)"
                  value={newAff.affiliateUrl}
                  onChange={(e) =>
                    setNewAff({ ...newAff, affiliateUrl: e.target.value })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Editorial description"
                  value={newAff.description}
                  onChange={(e) =>
                    setNewAff({ ...newAff, description: e.target.value })
                  }
                  className="w-full border border-[#D2C0A8] bg-[#F8F5EE] p-3 text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newAff.title || !newAff.affiliateUrl) return;
                    const ok = await mutateCMS(
                      "upsert_affiliate",
                      { ...newAff, id: `aff-${Date.now()}` },
                      "Affiliate recommendation added."
                    );
                    if (ok) {
                      setNewAff({
                        id: "",
                        title: "",
                        retailer: "",
                        category: "Lighting",
                        description: "",
                        affiliateUrl: "",
                        relAttribute: "sponsored noopener noreferrer",
                        enabled: true,
                      });
                    }
                  }}
                  className="border border-[#49392E] bg-[#49392E] px-5 py-2.5 text-[11px] text-[#F8F5EE] uppercase"
                >
                  Add Affiliate Item
                </button>
              </div>

              {db.affiliates.length > 0 && (
                <div className="border-t border-[#D2C0A8]/60 pt-4 space-y-2">
                  {db.affiliates.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border border-[#D2C0A8]/70 p-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#242220]">
                          {item.title}
                        </p>
                        <p className="text-[#7A6350]">{item.retailer}</p>
                      </div>
                      <span className="text-[#7A6350]">
                        {item.enabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 6: SITE SETTINGS, VERIFICATION & INBOX
        ==================================================================== */}
        {activeTab === "settings" && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 border border-[#D2C0A8] bg-[#FFFFFF] p-6 lg:col-span-7">
              <p className="editorial-label text-[#7A6350]">
                Brand & Verification Settings
              </p>
              <h2 className="font-headline text-2xl text-[#242220]">
                Site Configuration
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Announcement Bar Text
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.announcementText}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        announcementText: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.contactEmail}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        contactEmail: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Owner Logo Path (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="/images/brand/logo.png"
                    value={settingsDraft.logoUrl}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        logoUrl: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    ME Monogram Path (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="/images/brand/me-monogram.png"
                    value={settingsDraft.monogramUrl}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        monogramUrl: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Pinterest Verification Tag (p:domain_verify)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.pinterestDomainVerification}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        pinterestDomainVerification: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Google Site Verification
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.googleSiteVerification}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        googleSiteVerification: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    GA4 Measurement ID (G-...)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.ga4MeasurementId}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        ga4MeasurementId: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="editorial-label block text-[#7A6350]">
                    Plausible Domain (optional)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.plausibleDomain}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        plausibleDomain: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#D2C0A8] bg-[#F8F5EE] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  mutateCMS(
                    "update_settings",
                    settingsDraft,
                    "Site settings saved."
                  )
                }
                className="border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] text-[#F8F5EE] uppercase"
              >
                Save Site Settings
              </button>
            </div>

            <div className="border border-[#D2C0A8] bg-[#FFFFFF] p-6 lg:col-span-5">
              <p className="editorial-label text-[#7A6350]">
                Recent Correspondence & Signups
              </p>
              <h2 className="mt-1 font-headline text-2xl text-[#242220]">
                Editorial Inbox ({initialSubmissions.length})
              </h2>
              <div className="mt-4 max-h-96 space-y-3 overflow-y-auto">
                {initialSubmissions.length === 0 ? (
                  <p className="text-xs text-[#7A6350]">
                    No contact inquiries or newsletter signups logged yet.
                  </p>
                ) : (
                  initialSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="border border-[#D2C0A8]/70 bg-[#F8F5EE] p-3 text-xs"
                    >
                      <div className="flex justify-between">
                        <span className="editorial-label text-[#7A6350]">
                          {sub.type}
                        </span>
                        <span className="text-[#7A6350]">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-[#242220]">
                        {sub.name ? `${sub.name} — ` : ""}
                        {sub.email}
                      </p>
                      {sub.subject && (
                        <p className="mt-1 text-[#49392E]">{sub.subject}</p>
                      )}
                      {sub.message && (
                        <p className="mt-1 text-[#49392E]/80">{sub.message}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
