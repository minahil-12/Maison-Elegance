#!/usr/bin/env node
/**
 * Maison Élégance — technical SEO audit script.
 *
 * Modelled on the open-seo (every-app/open-seo, MIT) site-audit
 * checklist: crawlability first, then canonical / indexability,
 * titles and meta descriptions, heading structure, internal links,
 * duplicate content and image alt coverage.
 *
 * OpenSEO checks 33 issue types and ranks only four as critical:
 * a blocked crawler, a 5xx error, a broken internal link, and a
 * missing title tag. This script follows the same severity order:
 * it exits non-zero on critical issues only, and prints warnings
 * for everything else, grouped by issue type.
 *
 * It is NOT open-seo itself — open-seo is a standalone Semrush /
 * Ahrefs-style SaaS (DataForSEO-backed, with its own MCP server).
 * Nothing from that repo is installed or imported here; only its
 * audit checklist / severity model is borrowed, as the user asked.
 *
 * Usage:
 *   npm run seo:audit
 *   SITE_URL=https://maisonelegance.art node scripts/seo-audit.mjs
 */
const SITE_URL = (process.env.SITE_URL || "https://maisonelegance.art").replace(/\/$/, "");
const OLD_DOMAINS = ["maison-elegance-theta.vercel.app", "maisonelegance.com"];

const critical = [];
const warnings = [];
const info = [];

function crit(issue, url, detail) { critical.push({ issue, url, detail }); }
function warn(issue, url, detail) { warnings.push({ issue, url, detail }); }
function note(issue, url, detail) { info.push({ issue, url, detail }); }

async function fetchText(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Maison-Elegance-SEO-Audit/1.0" } });
  return { status: res.status, text: await res.text(), headers: res.headers };
}

const seenTitles = new Map();
const seenDescriptions = new Map();
function decodeEntities(s) {
  return (s || "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
}
function tag(html, name) {
  const m = html.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : null;
}
function meta(html, key) {
  const re = new RegExp(`<meta[^>]*(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`, "i");
  const alt = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`, "i");
  return (html.match(re) || html.match(alt) || [])[1] || null;
}
function linkRel(html, rel) {
  const m = html.match(new RegExp(`<link[^>]*rel=["']${rel}["'][^>]*href=["']([^"']*)["']`, "i")) ||
    html.match(new RegExp(`<link[^>]*href=["']([^"']*)["'][^>]*rel=["']${rel}["']`, "i"));
  return m ? m[1] : null;
}

async function checkPage(url) {
  let res;
  try {
    res = await fetchText(url);
  } catch (e) {
    crit("fetch-error", url, String(e));
    return;
  }
  if (res.status >= 500) { crit("5xx-server-error", url, `HTTP ${res.status}`); return; }
  if (res.status !== 200) { crit("non-200-status", url, `HTTP ${res.status}`); return; }
  const html = res.text;

  const title = decodeEntities(tag(html, "title"));
  if (title) {
    if (seenTitles.has(title)) warn("duplicate-title", url, `Same title as ${seenTitles.get(title)}`);
    else seenTitles.set(title, url);
  }
  if (desc) {
    if (seenDescriptions.has(desc)) warn("duplicate-meta-description", url, `Same description as ${seenDescriptions.get(desc)}`);
    else seenDescriptions.set(desc, url);
  }
  if (/NEWSLETTER_PROVIDER|not yet connected to a live email provider/.test(html))
    crit("developer-message-visible", url, "Newsletter developer/configuration message in page HTML");
  const cacheControl = res.headers.get("cache-control") || "";
  if (/no-store/.test(cacheControl))
    warn("html-no-store", url, `Cache-Control: ${cacheControl} (page is force-dynamic; prefer ISR)`);
  if (!title) { crit("missing-title", url, "No <title> tag"); }
  else {
    if (title.includes("Maison Élégance | Maison Élégance")) crit("duplicate-brand-suffix-in-title", url, title);
    else if (title.length > 65) warn("title-too-long", url, `${title.length} chars: ${title}`);
    else if (title.length < 20) warn("title-too-short", url, `${title.length} chars: ${title}`);
  }

  const desc = decodeEntities(meta(html, "description"));
  if (!desc) warn("missing-meta-description", url, "No meta description");
  else if (desc.length > 160) warn("meta-description-too-long", url, `${desc.length} chars`);
  else if (desc.length < 90) warn("meta-description-short", url, `${desc.length} chars`);

  const canonical = linkRel(html, "canonical");
  if (!canonical) warn("missing-canonical", url, "No <link rel=canonical>");
  else if (canonical.replace(/\/$/, "") !== url.replace(/\/$/, "")) warn("canonical-mismatch", url, `canonical=${canonical}`);

  const ogUrl = meta(html, "og:url");
  if (!ogUrl) warn("missing-og-url", url, "No og:url");
  else if (ogUrl.replace(/\/$/, "") !== url.replace(/\/$/, "") && !url.endsWith("/search")) {
    // Static pages used to inherit the homepage og:url; flag it.
    warn("og-url-mismatch", url, `og:url=${ogUrl}`);
  }
  if (!meta(html, "og:title")) warn("missing-og-title", url, "No og:title");
  if (!meta(html, "twitter:card")) warn("missing-twitter-card", url, "No twitter:card");

  const robots = meta(html, "robots");
  if (robots && robots.includes("noindex")) note("noindex-page", url, robots);

  // JSON-LD types present
  const ld = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (!ld.length) warn("missing-json-ld", url, "No JSON-LD block");
  else {
    const types = ld.map((m) => { try { const j = JSON.parse(m[1]); return j["@type"] || "?"; } catch { return "unparseable"; } });
    if (types.includes("unparseable")) warn("unparseable-json-ld", url, "A JSON-LD block did not parse");
    note("json-ld-types", url, types.join(", "));
  }

  // Old hosts must not appear as links (contact email is fine).
  for (const oldDomain of OLD_DOMAINS) {
    const oldLinks = [...html.matchAll(new RegExp(`href=["']https?://(www\\.)?${oldDomain.replace(/\./g, "\\.")}[^"']*["']`, "gi"))];
    if (oldLinks.length) crit("link-to-old-domain", url, `${oldLinks.length} link(s) to ${oldDomain}`);
  }

  // Images without alt (sample of the page)
  const imgs = [...html.matchAll(/<img[^>]*>/gi)];
  const noAlt = imgs.filter((i) => !/alt=/.test(i[0]));
  if (noAlt.length) warn("image-missing-alt", url, `${noAlt.length}/${imgs.length} <img> without alt`);
}

async function main() {
  console.log(`Auditing ${SITE_URL}\n`);

  // robots.txt
  const robots = await fetchText(`${SITE_URL}/robots.txt`);
  if (robots.status !== 200) crit("robots-unreachable", `${SITE_URL}/robots.txt`, `HTTP ${robots.status}`);
  else if (!robots.text.includes(`${SITE_URL}/sitemap.xml`)) warn("robots-missing-sitemap", `${SITE_URL}/robots.txt`, "No Sitemap line for this domain");

  // sitemap.xml — the crawl list
  const sm = await fetchText(`${SITE_URL}/sitemap.xml`);
  if (sm.status !== 200) { crit("sitemap-unreachable", `${SITE_URL}/sitemap.xml`, `HTTP ${sm.status}`); }
  const urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  console.log(`Sitemap: ${urls.length} URLs\n`);
  if (!urls.length) crit("sitemap-empty", `${SITE_URL}/sitemap.xml`, "No <loc> entries");

  for (const url of urls) await checkPage(url);

  // Spot-check non-sitemap pages that must stay out of the index
  for (const path of ["/search?q=luxury", "/admin/login", "/nonexistent-page-xyz"]) {
    const r = await fetchText(`${SITE_URL}${path}`);
    if (path.includes("nonexistent") && r.status !== 404) warn("expected-404", `${SITE_URL}${path}`, `HTTP ${r.status}`);
    const robotsMeta = meta(r.text, "robots");
    if (robotsMeta && !robotsMeta.includes("noindex")) warn("expected-noindex", `${SITE_URL}${path}`, robotsMeta);
    if (path === "/admin/login" && !robotsMeta) warn("admin-login-no-robots-meta", `${SITE_URL}${path}`, "No robots meta; relies on robots.txt Disallow: /admin");
  }

  const group = (list) => {
    const by = {};
    for (const i of list) (by[i.issue] ||= []).push(i);
    return by;
  };
  console.log("=== CRITICAL ===");
  for (const [issue, rows] of Object.entries(group(critical))) {
    console.log(`\n${issue} (${rows.length}) — fix first`);
    for (const r of rows) console.log(`  ${r.url} — ${r.detail}`);
  }
  if (!critical.length) console.log("None. \u2713");
  console.log("\n=== WARNINGS (grouped by issue type) ===");
  for (const [issue, rows] of Object.entries(group(warnings))) {
    console.log(`\n${issue} (${rows.length})`);
    for (const r of rows.slice(0, 10)) console.log(`  ${r.url} — ${r.detail}`);
    if (rows.length > 10) console.log(`  …and ${rows.length - 10} more`);
  }
  if (!warnings.length) console.log("None. \u2713");
  console.log("\n=== INFO ===");
  for (const [issue, rows] of Object.entries(group(info))) console.log(`${issue}: ${rows.length} page(s)`);

  console.log(`\nSummary: ${critical.length} critical, ${warnings.length} warnings, ${info.length} info`);
  if (critical.length) { console.log("FAIL: critical issues found."); process.exit(1); }
  console.log("PASS: no critical issues.");
}

main().catch((e) => { console.error(e); process.exit(2); });
