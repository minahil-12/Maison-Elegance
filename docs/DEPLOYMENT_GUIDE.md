# Maison Élégance — Production Deployment & Configuration Guide

## 1. GitHub Repository Setup
1. Initialize Git locally if not already initialized:
   ```bash
   git init
   git add .
   git commit -m "Initial Maison Élégance editorial website"
   ```
2. Create a private repository on GitHub (`maison-elegance-web`) and push `main`:
   ```bash
   git remote add origin https://github.com/<your-account>/maison-elegance-web.git
   git branch -M main
   git push -u origin main
   ```

## 2. Vercel Hosting Setup
1. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository (`maison-elegance-web`).
3. Keep the default **Next.js** framework preset (`npm run build`).
4. Add Environment Variables from `.env.example` in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL`: Your production domain (e.g. `https://maisonelegance.com`, no trailing slash).
   - `CONTACT_EMAIL`: Your genuine editorial email address.
   - `CMS_ADMIN_USERNAME` & `CMS_ADMIN_PASSWORD`: Strong credentials for `/admin`.
   - `CMS_SESSION_SECRET`: Random 32+ character string (`openssl rand -hex 32`).
   - Optional integrations (leave blank until ready):
     - `NEXT_PUBLIC_PINTEREST_VERIFICATION`
     - `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
     - `NEXT_PUBLIC_GA4_MEASUREMENT_ID`
     - `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`
     - `NEWSLETTER_PROVIDER`, `RESEND_API_KEY` / `MAILERLITE_API_KEY` / `CONVERTKIT_API_KEY`
     - `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `NEXT_PUBLIC_ADSENSE_ENABLED=false`, `ADS_TXT_CONTENT`
5. Deploy!

## 3. Custom Domain & Cloudflare DNS (Optional)
1. Purchase your domain through your preferred registrar (only with owner approval).
2. In Vercel: **Project Settings → Domains → Add** your root domain (`maisonelegance.com`) and `www` subdomain.
3. If routing DNS through **Cloudflare**:
   - Add an `A` record for `@` pointing to Vercel's recommended IP (`76.76.21.21`) and a `CNAME` for `www` pointing to `cname.vercel-dns.com`.
   - Set SSL/TLS mode to **Full (strict)** once Vercel issues the certificate.
   - Keep Cloudflare DNS proxy enabled or DNS-only per Vercel SSL verification instructions.

## 4. Pinterest Domain Verification & Article Rich Pins
1. Open **Pinterest Business → Settings → Claimed Accounts → Websites → Claim**.
2. Choose **Add HTML tag** and copy ONLY the `content="..."` value from `<meta name="p:domain_verify" content="YOUR_CODE" />`.
3. Paste `YOUR_CODE` into `NEXT_PUBLIC_PINTEREST_VERIFICATION` (or in `/admin` → **Settings & Inbox** → **Pinterest Verification Tag**) and redeploy.
4. Click **Verify** in Pinterest Business. Do not mark the domain as verified until Pinterest confirms success.
5. **Validate Article Rich Pins**:
   - Open [Pinterest Rich Pins Validator](https://developers.pinterest.com/tools/url-debugger/).
   - Submit a live published article URL (e.g., `https://maisonelegance.com/articles/10-breathtaking-luxury-dining-room-ideas`).
   - Confirm that Open Graph (`og:type="article"`, `article:published_time`, `og:title`, `og:description`, `og:image`) and `Article` JSON-LD pass validation, then apply for Rich Pins if prompted.

## 5. Google Search Console & Sitemap Submission
1. Add your property in [Google Search Console](https://search.google.com/search-console).
2. Copy the verification token into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy, then verify ownership.
3. Submit your dynamic sitemap URL: `https://maisonelegance.com/sitemap.xml`.

## 6. Analytics & Consent Configuration
1. **Google Analytics 4**: Add your Measurement ID (`G-XXXXXXXXXX`) to `NEXT_PUBLIC_GA4_MEASUREMENT_ID`. GA4 only loads after a visitor selects **Accept All** on the cookie consent banner.
2. **Plausible Analytics (Optional cookie-free)**: Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`.
3. Tracked events already wired in the app: `article_view`, `category_visit`, `pinterest_save_click`, `pinterest_profile_click`, `site_search`, and `newsletter_submit`.

## 7. CMS Persistence Note for Vercel Production
- The built-in `/admin` CMS reads and writes `content/cms-data.json` directly on Node servers (great for local editing, Git-committed drafts, and self-hosted Node).
- Because Vercel serverless functions have a read-only runtime filesystem after build, either:
  - Edit & approve articles locally in `/admin` and push `content/cms-data.json` + `public/uploads/` to GitHub (auto-redeploying Vercel cleanly with zero database cost), **OR**
  - Connect **Sanity CMS** using the included schemas in `sanity/schemas.ts` for real-time browser editing on Vercel.
