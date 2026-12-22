# Maison Élégance — Technical SEO

Canonical domain (connected in Vercel with SSL, 17 Dec 2026):
**https://maisonelegance.art/** — apex primary, `www` 308-redirects to apex.

Canonical switch (this change):
1. Default in `src/lib/pinterest.ts` and `.env.example` set to
   `https://maisonelegance.art`; Vercel production
   `NEXT_PUBLIC_SITE_URL` must match it (or be unset so the default applies).
2. Canonical, sitemap, robots, Open Graph/Twitter, JSON-LD and Pinterest
   destination URLs all derive from that one base (`SITE_BASE_URL`).
3. After merge/deploy, set the `maison-elegance-theta.vercel.app` domain in
   Vercel to 308-redirect to `maisonelegance.art` so already-published and
   already-scheduled Pins to the old host keep landing on the same paths.
   Do not remove the vercel.app domain.
4. Re-run `npm run seo:audit` and re-verify sitemap, robots.txt,
   canonicals and Google Search Console on the .art host.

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
SITE_URL=https://maisonelegance.art node scripts/seo-audit.mjs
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
   → Add property → **Domain** → `maisonelegance.art`.
2. Verify by DNS TXT in Spaceship Advanced DNS (Type TXT, Host `@`,
   Value the full `google-site-verification=…` string Google shows;
   keep the A/CNAME records untouched), then click Verify.
   HTML-tag alternative: copy the `content` value into
   `googleSiteVerification` in `content/cms-data.json`, redeploy, Verify.
3. Submit the sitemap: Sitemaps → Add a new sitemap →
   `https://maisonelegance.art/sitemap.xml`
4. Request indexing for the homepage and priority articles
   (URL Inspection → Request indexing), then check Page indexing
   and confirm Google chose the maisonelegance.art canonical.

Pinterest: fill `pinterestDomainVerification` in the CMS, redeploy,
then claim the domain in Pinterest settings. The layout emits
`p:domain_verify` when it is set.


## Full SEO pass (22 Dec 2026)

- Newsletter: the public form no longer shows developer/configuration
  text when no provider is configured; it shows a graceful
  "opening shortly" message and never fakes success. Providers now
  supported via env: MailerLite (recommended free start), Buttondown
  and Mailchimp (both double opt-in), Resend, ConvertKit, webhook.
  See `.env.example`. Activation needs only the provider API key
  (plus audience/group/form id where listed) in Vercel env.
- Performance: homepage, category pages and sitemap use ISR
  (`revalidate = 3600`, category `generateStaticParams`) instead of
  `force-dynamic` no-store HTML. Article pages stay dynamic because
  of the admin `?preview=1` check.
- Categories: empty categories are `indexable: false` until populated;
  related-category links only point at populated indexable categories;
  category intros expanded to hub copy; category titles shortened and
  de-duplicated against article titles; `CollectionPage`/`ItemList`
  JSON-LD added.
- Articles: in-body contextual internal links (`[anchor](/articles/…)`
  in CMS copy, rendered by the article page), related rail respects
  CMS order and shows four, hallway article expanded 8 → 12 sections
  to match its title, thin-article intros expanded, keyword
  cannibalisation secondaries removed, reading times recalculated.
- Pinterest safety: repeat/banned-topic articles carry
  `pinterest.doNotPin: true` in CMS. Articles stay live; never pin them.
- Audit script: decodes HTML entities before measuring titles, and
  now flags duplicate titles/descriptions, visible developer
  messages, and no-store HTML.
- Still owner-side: GA4 measurement ID (site code already supports
  it via CMS/env), Search Console sitemap submission confirmation,
  newsletter provider account/API key, fresh section images for
  kitchen/coffee/cream/emerald/dining articles.
