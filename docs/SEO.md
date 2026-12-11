# Maison Élégance — Technical SEO

Canonical domain (temporary, until the custom domain is bought):
**https://maison-elegance-theta.vercel.app/**

When `maisonelegance.com` is purchased and connected in Vercel:
1. Set `NEXT_PUBLIC_SITE_URL=https://maisonelegance.com` in Vercel.
2. Restore the default in `src/lib/pinterest.ts` to `https://maisonelegance.com`.
3. Redeploy, re-run `npm run seo:audit`, and re-verify the sitemap,
   robots.txt, canonicals and Google Search Console.

## Reference: every-app/open-seo

`https://github.com/every-app/open-seo` (MIT) is a standalone
open-source Semrush / Ahrefs alternative — keyword research, rank
tracking, competitor insights, backlinks, site audits, AI visibility,
backed by DataForSEO, with an MCP server and agent skills.

It is **not** a library and is **not installed** in this repo. What
we borrowed from it is its site-audit model, from its technical SEO
audit checklist:

- 33 issue types, grouped by issue type first (one template fault
  usually explains dozens of rows), not by page.
- Only 4 are critical: a blocked crawler, a 5xx error, a broken
  internal link, and a missing title tag.
- Every issue should carry its fix, so an audit becomes a work order.

That model is implemented here as `scripts/seo-audit.mjs`
(no dependencies — it fetches the live site and checks the sitemap
URLs). Run it after any template, routing, or CMS change:

```bash
npm run seo:audit
# or against another deployment:
SITE_URL=https://maison-elegance-theta.vercel.app node scripts/seo-audit.mjs
```

It exits non-zero on critical issues only.

## What this branch fixed (audit, 11 Dec 2026)

1. **Duplicate brand suffix in `<title>`** — every article and
   category title was `… | Maison Élégance | Maison Élégance`
   (up to 110 chars) because CMS `metaTitle`/`seoTitle` already
   end with the suffix and the layout template appends it again.
   Fix: `stripBrandSuffix()` in `src/lib/seo.ts`, used in
   `articles/[slug]` and `categories/[slug]` `generateMetadata()`.
   OG/Twitter titles keep the full single-suffix title.
2. **Static pages shared the homepage OG card** — about, contact
   and the five policy pages had no `openGraph`/`twitter`, so
   `og:url` was the homepage. Fix: `buildStaticPageMetadata()`
   in `src/lib/seo.ts`, now used by all seven pages, plus an
   explicit OG/Twitter card on the homepage.
3. **Category Twitter cards missing** — added a `twitter` block
   to `categories/[slug]` `generateMetadata()`, mirroring OG.
4. **`/admin/login` had no robots meta** — it is a client
   component, so the noindex metadata lives in the new server
   layout `src/app/admin/login/layout.tsx`.
5. **OG image dimensions hardcoded wrong** — article/category
   OG images hardcoded 832×1248 for every hero, but heroes vary
   (682×1024, 1344×756). Width/height are now omitted so
   crawlers read the real image; layout OG images (whose
   dimensions are known) keep theirs.
6. **JSON-LD** — `buildArticleJsonLd` is now `@type: BlogPosting`
   with a publisher logo object; `WebSite` `SearchAction`
   `query-input` is now the object form
   (`PropertyValueSpecification`) instead of the legacy string.
7. **Keyword cannibalisation** — two published articles shared
   focus keyword `luxury bathroom ideas`. The private-spa article
   (`12-luxury-bathroom-ideas-private-spa`) now uses
   `private spa bathroom ideas` in `content/cms-data.json`.
8. **`/search`** — added canonical + OG/Twitter; it stays
   `noindex, follow`.

## Known, deliberately not changed here

- **No-index categories are still linked** from the homepage/nav
  (5 `indexable=false` categories plus empty ones). They return
  200 with `noindex, follow` and a self-canonical, and are
  excluded from the sitemap. Remove them from nav, or flip them
  `indexable` when their first articles publish — a content
  decision, not a code fix.
- **Draft meta descriptions** (89–129 chars, several under 120)
  should be lengthened to ~120–155 before publishing.
- **Verification / analytics are empty** in `content/cms-data.json`
  `siteSettings`: `googleSiteVerification`, `pinterestDomainVerification`,
  `ga4MeasurementId`. Fill these when you have the codes; the
  layout already emits the tags when they are set.
- **`/ads.txt` returns 404** until `ADS_TXT_CONTENT` is set — expected.
- No `generateStaticParams`; pages are `force-dynamic`. Fine at
  this scale.

## Google Search Console (once this branch is deployed)

1. Go to [Google Search Console](https://search.google.com/search-console)
   → Add property → **URL prefix** → `https://maison-elegance-theta.vercel.app/`
   (a Domain property does not apply to a vercel.app subdomain).
2. Verify by HTML tag: copy the `content` value Google gives you
   into `googleSiteVerification` in `content/cms-data.json`
   (or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` if you add that env
   var), redeploy, then click Verify. The layout emits
   `<meta name="google-site-verification">` when it is set.
3. Submit the sitemap: Sitemaps → Add a new sitemap →
   `https://maison-elegance-theta.vercel.app/sitemap.xml`
4. Request indexing for the homepage and the 8 published articles
   (URL Inspection → Request indexing), then check Pages / Coverage
   and confirm Google chose the vercel.app canonical.
5. After the custom domain switch, repeat steps 1–4 for
   `https://maisonelegance.com/`.

Pinterest: fill `pinterestDomainVerification` in the CMS, redeploy,
then claim the domain in Pinterest settings. The layout emits
`p:domain_verify` when it is set.
