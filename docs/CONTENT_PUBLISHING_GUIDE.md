# Maison Élégance — Editorial & Pinterest Publishing Guide

## 1. Supplying Brand Logo & Remaining Photography
1. **Logo & Monogram**: Add your supplied logo and ME monogram to `public/images/brand/logo.png` and `public/images/brand/me-monogram.png`, then set their paths in `/admin` → **Settings & Inbox**.
2. **Remaining 5 Visual Slots**: Upload your original Pinterest / licensed photographs in `/admin` → **Media Library** (or drop into `public/images/editorial/`) and assign them in **Categories & Galleries** to:
   - `Modern Luxury Kitchens` category
   - `Outdoor Living` category
   - Dining Collection Style 05 (`Italian Marble Mansion`)
   - Dining Collection Style 09 (`Contemporary Natural Stone`)
   - Dining Collection Style 10 (`Royal Blue & Silver Luxury`)

## 2. Draft → Review → Publish Workflow
1. All 20 initial article topics from your editorial roadmap are preloaded in `/admin`:
   - 7 flagship articles (led by the Dining Room Collection, Quiet Luxury Living, Five-Star Bedroom, Spa Bathroom, and Luxury for Less) are live.
   - 13 additional topics are stored as `draft` items so unfinished articles are never published or indexed prematurely.
2. Open `/admin`, click **Edit** on any draft, attach original 2:3 vertical images (recommended **1000 × 1500 px**), refine SEO metadata, and click **Preview** (`/articles/<slug>?preview=1`).
3. Move status from `draft` → `review` → `published` (or `scheduled`) once approved.

## 3. Pinterest Pin Workflow & CSV Export
1. Every article includes a dedicated **Pinterest Publishing Panel** storing:
   - Pin Title, Pin Description, Alt Text, Target Board, Keywords
   - Image URL & Clean Destination URL with UTM parameters (`utm_source=pinterest&utm_medium=organic&utm_campaign=...&utm_content=...`)
   - Publication status & Published Pin URL
2. In `/admin` → **Pinterest Publishing & CSV**, copy individual fields in one click or click **Export Pins CSV** to download all pin records for manual scheduling in Pinterest Business.
3. Canonical tags on every article page omit all UTM query parameters so search engines consolidate authority cleanly.
