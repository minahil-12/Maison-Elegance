export type ArticleStatus = "draft" | "review" | "scheduled" | "published";

export type ImageSourceType =
  | "owner_supplied"
  | "licensed_cc0"
  | "conceptual_ai";

export interface ImageAsset {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  aspectRatio: "2:3" | "16:9" | "4:5" | "1:1";
  sourceType: ImageSourceType;
  attributionNote?: string;
  pinterestTitle?: string;
  pinterestDescription?: string;
  targetBoard?: string;
  createdAt: string;
}

export interface PinterestPinMeta {
  pinTitle: string;
  pinDescription: string;
  altText: string;
  targetBoard: string;
  keywords: string[];
  imageUrl: string;
  destinationPath: string;
  utmCampaign: string;
  utmContent: string;
  status: "ready" | "queued" | "published";
  // True for repeat/banned topics (living room, bedroom, bathroom,
  // dining table, Christmas): article stays live, never pin it.
  doNotPin?: boolean;
  pinUrl?: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  subheading?: string;
  body: string[];
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageSourceType?: ImageSourceType;
  colourPaletteDetails?: string;
  furnitureAndMaterials?: string;
  lightingRecommendations?: string;
  practicalAdvice?: string;
  pinterestCaption?: string;
  utmContent?: string;
}

export interface AffiliateRecommendation {
  id: string;
  title: string;
  retailer: string;
  category: string;
  priceNote?: string;
  description: string;
  imageUrl?: string;
  affiliateUrl: string;
  relAttribute?: string;
  enabled: boolean;
}

export interface PalettePairing {
  name: string;
  palette: string;
  materials: string;
  note: string;
  swatches?: string[];
}

export interface BudgetVsLuxuryRow {
  element: string;
  budget: string;
  luxury: string;
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

/**
 * AEO (answer-engine optimisation) fields. All optional: articles
 * without them render exactly as before, so existing CMS records
 * need no migration. Exact shapes for content backfill:
 *
 *   "quickAnswer": "40-60 word direct answer to the article's core question."
 *   "comparisonTable": {
 *     "title": "Optional heading",
 *     "columns": ["Element", "Option A", "Option B"],
 *     "rows": [["Finish", "Matte", "Gloss"]]
 *   }
 *   "getTheLook": {
 *     "title": "Optional heading",
 *     "items": [
 *       { "label": "Linen curtains", "text": "Why/how to use them." },
 *       { "label": "Brass sconces", "text": "...", "href": "/articles/..." }
 *     ]
 *   }
 *
 * comparisonTable.rows[i] should have one cell per column; the
 * template pads/truncates ragged rows defensively. getTheLook
 * href is optional and should be an internal path ("/articles/…"
 * or "/categories/…") where possible; absolute https:// URLs are
 * rendered as external links.
 */
export interface ArticleComparisonTable {
  title?: string;
  columns: string[];
  rows: string[][];
}

export interface GetTheLookItem {
  label: string;
  text: string;
  href?: string;
}

export interface ArticleGetTheLook {
  title?: string;
  items: GetTheLookItem[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  categorySlug: string;
  categoryName: string;
  authorId: string;
  status: ArticleStatus;
  featured: boolean;
  isMaisonEdit?: boolean;
  isDiningCollection?: boolean;
  isLuxuryForLess?: boolean;
  heroImage: string;
  heroImageAlt: string;
  /** Measured pixel dimensions of heroImage, for og:image tags. */
  heroImageWidth?: number;
  heroImageHeight?: number;
  heroImageCaption?: string;
  heroImageSourceType: ImageSourceType;
  readingTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  scheduledFor?: string;
  intro: string[];
  /** 40-60 word direct answer, rendered in the AEO box under the H1
   *  and targeted by BlogPosting speakable schema (#quick-answer). */
  quickAnswer?: string;
  keyTakeaways?: string[];
  designerTips?: string[];
  designerTipsSubtitle?: string;
  palettePairings?: PalettePairing[];
  budgetVsLuxury?: BudgetVsLuxuryRow[];
  comparisonTable?: ArticleComparisonTable;
  getTheLook?: ArticleGetTheLook;
  faq?: ArticleFaq[];
  sections: ArticleSection[];
  closingNote?: string;
  relatedArticleSlugs: string[];
  affiliateIds: string[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    focusKeyword: string;
    secondaryKeywords: string[];
    canonicalUrl?: string;
    ogImage?: string;
    noIndex?: boolean;
  };
  pinterest: PinterestPinMeta;
}

export interface Category {
  slug: string;
  name: string;
  shortLabel: string;
  seoTitle: string;
  metaDescription: string;
  intro: string;
  heroImage: string;
  heroImageAlt: string;
  heroImageWidth?: number;
  heroImageHeight?: number;
  heroImageSourceType: ImageSourceType;
  featuredInRoomGrid?: boolean;
  navGroup?:
    | "primary"
    | "rooms"
    | "styling"
    | "budget"
    | "hidden";
  relatedCategorySlugs: string[];
  indexable: boolean;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatarUrl?: string;
}

export interface ColourSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface ColourPalette {
  id: string;
  slug: string;
  name: string;
  mood: string;
  description: string;
  swatches: ColourSwatch[];
  relatedCategorySlug: string;
  relatedArticleSlug?: string;
  previewImage: string;
  previewImageAlt: string;
  pinterestCaption: string;
}

export interface InteriorGalleryItem {
  id: string;
  title: string;
  styleTag: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  imageSourceType: ImageSourceType;
  destinationUrl: string;
  utmCampaign: string;
  utmContent: string;
  pinterestCaption: string;
  collection: "dining_10" | "pinterest_community" | "room_showcase";
}

/**
 * Per-placement ad configuration. `false` disables the placement,
 * `true` enables it without a unit ID (Auto ads), and a numeric
 * string enables it as a manual ad unit with that data-ad-slot ID.
 */
export type AdSlotSetting = boolean | string;

export interface AdSlotConfig {
  betweenArticleSections: AdSlotSetting;
  belowArticleIntro: AdSlotSetting;
  desktopSidebar: AdSlotSetting;
  afterArticleContent: AdSlotSetting;
  betweenHomepageSections: AdSlotSetting;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  description: string;
  announcementText: string;
  pinterestProfileUrl: string;
  pinterestHandle: string;
  pinterestDomainVerification: string;
  googleSiteVerification: string;
  ga4MeasurementId: string;
  plausibleDomain: string;
  adsenseClientId: string;
  adsenseEnabled: boolean;
  adSlots: AdSlotConfig;
  contactEmail: string;
  logoUrl: string;
  monogramUrl: string;
  newsletterHeadline: string;
  newsletterDescription: string;
  newsletterProviderConfigured: boolean;
  copyrightName: string;
}

export interface CMSDatabase {
  siteSettings: SiteSettings;
  authors: Author[];
  categories: Category[];
  articles: Article[];
  colourPalettes: ColourPalette[];
  galleries: InteriorGalleryItem[];
  imageAssets: ImageAsset[];
  affiliates: AffiliateRecommendation[];
}

export interface SubmissionRecord {
  id: string;
  type: "newsletter" | "contact";
  email: string;
  name?: string;
  subject?: string;
  message?: string;
  consent?: boolean;
  providerStatus: string;
  createdAt: string;
}
