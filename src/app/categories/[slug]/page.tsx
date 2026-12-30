import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getCategoryBySlug,
  getPublishedArticlesByCategory,
  readCMSDatabase,
} from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { NewsletterSection } from "@/components/NewsletterSection";
import { InteractiveColourPalettes } from "@/components/InteractiveColourPalettes";
import { PinterestIcon } from "@/components/PinterestIcon";
import { ViewTracker } from "@/components/ViewTracker";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  INDEXABLE_ROBOTS,
  serializeJsonLd,
  SITE_NAME,
  stripBrandSuffix,
} from "@/lib/seo";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const revalidate = 3600;

export function generateStaticParams() {
  return readCMSDatabase().categories.map((cat) => ({ slug: cat.slug }));
}

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const db = readCMSDatabase();
  const category = getCategoryBySlug(slug, db);
  if (!category) return {};

  const articles = getPublishedArticlesByCategory(slug, db);
  const shouldIndex = category.indexable && articles.length > 0;
  const canonical = buildAbsoluteUrl(`/categories/${category.slug}`);

  return {
    // CMS seoTitle already ends with "| Maison Élégance"; strip it so
    // the layout template does not duplicate it in <title>.
    title: stripBrandSuffix(category.seoTitle),
    description: category.metaDescription,
    alternates: { canonical },
    robots: shouldIndex
      ? INDEXABLE_ROBOTS
      : { index: false, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: category.seoTitle,
      description: category.metaDescription,
      url: canonical,
      images: [
        {
          url:
            category.heroImage ||
            "/images/editorial/hero-luxury-mansion-salon.jpg",
          ...(category.heroImage && category.heroImageWidth && category.heroImageHeight
            ? {
                width: category.heroImageWidth,
                height: category.heroImageHeight,
              }
            : category.heroImage
              ? {}
              : { width: 1344, height: 756 }),
          alt: category.heroImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: category.seoTitle,
      description: category.metaDescription,
      images: [
        category.heroImage || "/images/editorial/hero-luxury-mansion-salon.jpg",
      ],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const db = readCMSDatabase();
  const category = getCategoryBySlug(slug, db);

  if (!category) {
    notFound();
  }

  const articles = getPublishedArticlesByCategory(slug, db);
  const relatedCategories = db.categories.filter(
    (c) =>
      category.relatedCategorySlugs.includes(c.slug) &&
      c.indexable &&
      getPublishedArticlesByCategory(c.slug, db).length > 0
  );
  const diningGallery =
    slug === "luxury-dining-rooms"
      ? db.galleries.filter((g) => g.collection === "dining_10")
      : [];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: category.name, path: `/categories/${category.slug}` },
  ]);
  const collectionJsonLd = buildCollectionPageJsonLd(category, articles);

  return (
    <div className="bg-[#F8F5EE]">
      <ViewTracker
        event="category_visit"
        payload={{ category: category.slug }}
      />

      {/* Category Hero */}
      <section className="border-b border-[#D2C0A8] bg-[#EDE5D8]/55 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#7A6350]">
            <Link href="/" className="hover:text-[#49392E]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#49392E]" aria-current="page">
              {category.name}
            </span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="editorial-label text-[#7A6350]">
                Maison Élégance Archive
              </p>
              <h1 className="mt-3 font-headline text-4xl leading-tight text-[#242220] sm:text-5xl">
                {category.name}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#49392E]/90">
                {category.intro}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={db.siteSettings.pinterestProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
                >
                  <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
                  <span>Explore on Pinterest</span>
                </a>
                {!category.indexable && (
                  <span className="border border-[#C2A77D]/60 bg-[#F8F5EE] px-3 py-2 text-[11px] tracking-[0.12em] text-[#7A6350] uppercase">
                    Editorial Portfolio In Curation
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <EditorialImage
                imageUrl={category.heroImage}
                alt={category.heroImageAlt}
                sourceType={category.heroImageSourceType}
                destinationPath={`/categories/${category.slug}`}
                pinterestDescription={`${category.name} — luxury interior design inspiration by Maison Élégance.`}
                utmCampaign="category_hero"
                utmContent={category.slug}
                aspectClass="aspect-[4/5]"
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                plateTitle={category.name}
                plateSubtitle={category.intro}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Published Articles in Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="border-b border-[#D2C0A8] pb-6">
          <p className="editorial-label text-[#7A6350]">Editorial Stories</p>
          <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
            Curated Guides & Inspiration
          </h2>
        </div>

        {articles.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col border-b border-[#D2C0A8]/60 pb-8"
              >
                <Link href={`/articles/${article.slug}`} className="block">
                  <EditorialImage
                    imageUrl={article.heroImage}
                    alt={article.heroImageAlt}
                    sourceType={article.heroImageSourceType}
                    destinationPath={`/articles/${article.slug}`}
                    pinterestDescription={article.pinterest.pinDescription}
                    utmCampaign={article.pinterest.utmCampaign}
                    utmContent={article.pinterest.utmContent}
                    aspectClass="aspect-[2/3]"
                  />
                </Link>
                <div className="mt-5 flex flex-1 flex-col">
                  <p className="editorial-label text-[#7A6350]">
                    {article.readingTimeMinutes} Min Read
                  </p>
                  <h3 className="mt-2 font-headline text-2xl leading-snug text-[#242220]">
                    <Link
                      href={`/articles/${article.slug}`}
                      className="transition-colors hover:text-[#7A6350]"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#49392E]/85">
                    {article.excerpt}
                  </p>
                  <Link
                    href={`/articles/${article.slug}`}
                    className="mt-5 inline-block text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 hover:text-[#242220]"
                  >
                    Read Article
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-[#D2C0A8] bg-[#EDE5D8]/50 p-8 sm:p-12">
            <h3 className="font-headline text-2xl text-[#242220]">
              New Stories Currently in Editorial Review
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#49392E]/85">
              Our editorial desk is finalising original photography and
              architectural notes for {category.name}. In the meantime, explore
              our published dining room, living room, and bedroom features or
              subscribe below to be notified when new guides go live.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/articles/10-breathtaking-luxury-dining-room-ideas"
                className="border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
              >
                Explore Dining Collection
              </Link>
              <Link
                href="/articles/15-quiet-luxury-living-room-ideas"
                className="border border-[#D2C0A8] bg-[#F8F5EE] px-6 py-3 text-[11px] tracking-[0.16em] text-[#49392E] uppercase hover:border-[#49392E]"
              >
                Quiet Luxury Living Rooms
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Hub depth: how this collection is edited and used */}
      {articles.length > 0 && (
        <section className="border-t border-[#D2C0A8]/70 bg-[#F8F5EE] py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <p className="editorial-label text-[#7A6350]">About This Collection</p>
            <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
              How to Use Our {category.name} Guides
            </h2>
            <div className="mt-5 space-y-5 text-base leading-[1.85] text-[#49392E]">
              <p>
                Every guide in {category.name} is written to be planned
                from, not only saved: each one names specific materials,
                measurements, colour pairings and lighting temperatures,
                shows the idea in a full room rather than a cropped detail,
                and links its sources where a claim needs one. Start with
                the guide above, note the proportions and palette that suit
                your room, then follow the related categories below to
                carry the same materials and light through adjoining spaces.
              </p>
              <p>
                Our editorial standard is the same across the archive:
                original writing, honest image labelling, owner approval
                before publication, and dated corrections. If a detail in
                this collection looks wrong, write to the desk via our{" "}
                <Link href="/contact" className="underline decoration-[#C2A77D] underline-offset-4">contact page</Link>{" "}
                and it will be checked against the source.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Special Gallery for Dining Rooms */}
      {diningGallery.length > 0 && (
        <section className="border-t border-[#D2C0A8]/70 bg-[#EDE5D8]/45 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="editorial-label text-[#7A6350]">Visual Index</p>
            <h2 className="mt-2 font-headline text-3xl text-[#242220]">
              Ten Dining Room Styles to Save
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {diningGallery.map((item) => (
                <Link
                  key={item.id}
                  href={item.destinationUrl}
                  className="group block"
                >
                  <EditorialImage
                    imageUrl={item.imageUrl}
                    alt={item.imageAlt}
                    sourceType={item.imageSourceType}
                    destinationPath={item.destinationUrl}
                    pinterestDescription={item.pinterestCaption}
                    utmCampaign={item.utmCampaign}
                    utmContent={item.utmContent}
                    aspectClass="aspect-[2/3]"
                    plateTitle={item.title}
                    plateSubtitle={item.description}
                  />
                  <h3 className="mt-3 font-headline text-lg text-[#242220] group-hover:text-[#7A6350]">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Colour Palettes when viewing Colour Palettes category */}
      {slug === "interior-colour-palettes" && (
        <InteractiveColourPalettes palettes={db.colourPalettes} />
      )}

      {/* Related Categories */}
      {relatedCategories.length > 0 && (
        <section className="border-t border-[#D2C0A8]/70 bg-[#F8F5EE] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="editorial-label text-[#7A6350]">Continue Exploring</p>
            <h2 className="mt-2 font-headline text-2xl text-[#242220] sm:text-3xl">
              Related Categories
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {relatedCategories.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/categories/${rel.slug}`}
                  className="group border border-[#D2C0A8] bg-[#FFFFFF] p-6 transition-colors hover:border-[#C2A77D]"
                >
                  <p className="editorial-label text-[#7A6350]">Category</p>
                  <h3 className="mt-2 font-headline text-xl text-[#242220] group-hover:text-[#7A6350]">
                    {rel.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#49392E]/85">
                    {rel.intro}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <NewsletterSection settings={db.siteSettings} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(collectionJsonLd) }}
      />
    </div>
  );
}
