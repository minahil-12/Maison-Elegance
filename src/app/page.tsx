import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublishedArticles, readCMSDatabase } from "@/lib/cms/store";
import { EditorialImage } from "@/components/EditorialImage";
import { InteractiveColourPalettes } from "@/components/InteractiveColourPalettes";
import { LatestArticlesGrid } from "@/components/LatestArticlesGrid";
import { NewsletterSection } from "@/components/NewsletterSection";
import { PinterestIcon } from "@/components/PinterestIcon";
import { AdSlot } from "@/components/AdSlot";
import { SITE_BASE_URL } from "@/lib/pinterest";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Maison Élégance | The Art of Living Well" },
  description:
    "Discover timeless luxury interiors, elegant home decor, quiet luxury living rooms, dining room design, and attainable decorating inspiration.",
  alternates: {
    canonical: `${SITE_BASE_URL}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: "Maison Élégance",
    locale: "en_US",
    url: `${SITE_BASE_URL}/`,
    title: "Maison Élégance | The Art of Living Well",
    description:
      "Discover timeless luxury interiors, elegant home decor, quiet luxury living rooms, dining room design, and attainable decorating inspiration.",
    images: [
      {
        url: "/images/editorial/hero-luxury-mansion-salon.jpg",
        width: 1344,
        height: 756,
        alt: "Maison Élégance sunlit luxury salon interior",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Maison Élégance | The Art of Living Well",
    description:
      "Discover timeless luxury interiors, elegant home decor, quiet luxury living rooms, dining room design, and attainable decorating inspiration.",
    images: ["/images/editorial/hero-luxury-mansion-salon.jpg"],
  },
};

const LUXURY_FOR_LESS_TOPICS = [
  {
    title: "Expensive-Looking Curtains",
    summary:
      "Mount weighted linen drapery two inches below the ceiling crown and extend rods past window casings to elongate architectural height.",
    href: "/articles/7-affordable-ways-make-home-look-expensive#budget-curtains",
  },
  {
    title: "Elevated Lighting Upgrades",
    summary:
      "Standardise bulbs to warm 2700K and layer alabaster sconces or pleated-shade lamps to soften evening ambience.",
    href: "/articles/7-affordable-ways-make-home-look-expensive#budget-lighting",
  },
  {
    title: "Coffee Table Styling",
    summary:
      "Anchor living rooms using hardcover monographs, a travertine tray, and a single sculptural ceramic vessel.",
    href: "/categories/coffee-table-styling",
  },
  {
    title: "Affordable Luxury Furniture",
    summary:
      "Prioritise clean silhouettes in Belgian linen, solid oak, and honed stone accents over ornate statement trends.",
    href: "/categories/luxury-on-a-budget",
  },
  {
    title: "Luxury Bedroom Styling",
    summary:
      "Crisp neutral sheets, folded end-of-bed throws, and symmetrical bedside lighting recreate five-star calm.",
    href: "/articles/12-luxury-bedroom-ideas-five-star-hotel",
  },
  {
    title: "Budget-Friendly Bathroom Decor",
    summary:
      "Swap chrome pulls for brushed brass, decant toiletries into amber glass, and hang plush waffle-weave towels.",
    href: "/articles/12-luxury-bathroom-ideas-private-spa",
  },
  {
    title: "Interior Decorating Mistakes",
    summary:
      "Correct undersized rugs, high-hung artwork, and disjointed finishes with timeless proportion rules.",
    href: "/categories/architectural-interior-details",
  },
];

export default function HomePage() {
  const db = readCMSDatabase();
  const { siteSettings, categories, colourPalettes, galleries } = db;
  const publishedArticles = getPublishedArticles(db);

  // Eight room cards on the homepage; the full index lives at
  // /categories so the homepage stays an edited front page, not a
  // directory of every hub.
  const roomCategories = categories
    .filter(
      (c) =>
        c.featuredInRoomGrid &&
        c.indexable &&
        publishedArticles.some((a) => a.categorySlug === c.slug)
    )
    .slice(0, 8);
  const maisonEditArticles = publishedArticles
    .filter((a) => a.isMaisonEdit)
    .slice(0, 4);
  const leadEdit = maisonEditArticles[0] || publishedArticles[0];
  const supportingEdits = maisonEditArticles.slice(1, 4);

  const diningTenStyles = galleries
    .filter((g) => g.collection === "dining_10")
    .slice(0, 5);
  const pinterestGallery = galleries.filter(
    (g) => g.collection === "pinterest_community"
  );

  return (
    <div className="bg-[#F8F5EE]">
      {/* =====================================================================
          SECTION 3: CINEMATIC HERO SECTION
      ====================================================================== */}
      <section
        aria-label="Hero showcase"
        className="relative overflow-hidden border-b border-[#D2C0A8] bg-[#242220]"
      >
        <div className="relative min-h-[540px] w-full sm:min-h-[640px] lg:min-h-[720px]">
          <Image
            src="/images/editorial/hero-luxury-mansion-salon.jpg"
            alt="AI-generated conceptual visualisation of a sunlit luxury mansion salon with limestone arches, sculptural brass chandelier, and ivory bouclé sofas"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          {/* Subtle architectural gradient concentrated at lower-left so ceiling & chandelier stay open */}
          <span className="absolute bottom-3 left-3 z-10 bg-[#242220]/85 px-2 py-1 text-[9px] font-medium tracking-[0.14em] text-[#F8F5EE] uppercase backdrop-blur-xs sm:bottom-4 sm:left-4">
            AI-generated conceptual visualisation
          </span>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#242220]/80 via-[#242220]/25 to-transparent lg:bg-gradient-to-r lg:from-[#242220]/75 lg:via-[#242220]/25 lg:to-transparent"
          />

          <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl items-end px-4 pb-12 pt-28 sm:min-h-[620px] sm:px-6 sm:pb-16 lg:min-h-[680px] lg:items-end lg:px-8 lg:pb-20">
            <div className="max-w-xl border-l border-[#C2A77D]/70 pl-5 sm:pl-8">
              <p className="editorial-label text-[#EDE5D8]">
                Maison Élégance · Issue 01
              </p>
              <h1 className="mt-3 font-headline text-4xl leading-[1.08] font-normal text-[#FFFFFF] sm:text-5xl lg:text-6xl">
                The Art of Living Beautifully
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#F8F5EE]/92 sm:text-base">
                Discover timeless interiors, elegant home decor and thoughtfully
                curated inspiration for a home that feels extraordinary.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#explore-rooms"
                  className="border border-[#F8F5EE] bg-[#F8F5EE] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#242220] uppercase transition-colors hover:bg-[#EDE5D8]"
                >
                  Explore Interiors
                </a>
                <a
                  href={siteSettings.pinterestProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#C2A77D] bg-[#242220]/55 px-6 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F8F5EE] uppercase backdrop-blur-xs transition-colors hover:bg-[#49392E]"
                >
                  <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
                  <span>Follow Us on Pinterest</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: EXPLORE BY ROOM
      ====================================================================== */}
      <section
        id="explore-rooms"
        aria-labelledby="explore-rooms-heading"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#D2C0A8] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label text-[#7A6350]">
              Architectural Spaces
            </p>
            <h2
              id="explore-rooms-heading"
              className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
            >
              Explore by Room
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#49392E]/80">
            Browse curated design studies across living salons, primary suites,
            formal dining rooms, and restorative sanctuaries.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {roomCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group block"
            >
              <EditorialImage
                imageUrl={cat.heroImage}
                alt={cat.heroImageAlt}
                sourceType={cat.heroImageSourceType}
                destinationPath={`/categories/${cat.slug}`}
                pinterestDescription={`${cat.name} — curated luxury home decor inspiration by Maison Élégance.`}
                utmCampaign="explore_by_room"
                utmContent={cat.slug}
                aspectClass="aspect-[2/3]"
                quality={70}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                plateTitle={cat.name}
                plateSubtitle={cat.intro}
              />
              <div className="mt-4 flex items-center justify-between border-b border-[#D2C0A8]/60 pb-3">
                <h3 className="font-headline text-xl text-[#242220] transition-colors group-hover:text-[#7A6350]">
                  {cat.shortLabel === "Living Rooms"
                    ? "Luxury Living Rooms"
                    : cat.shortLabel === "Bedrooms"
                      ? "Elegant Bedrooms"
                      : cat.shortLabel === "Dining Rooms"
                        ? "Luxury Dining Rooms"
                        : cat.shortLabel === "Kitchens"
                          ? "Modern Kitchens"
                          : cat.shortLabel === "Bathrooms"
                            ? "Spa-Inspired Bathrooms"
                            : cat.shortLabel === "Home Offices"
                              ? "Dream Home Offices"
                              : cat.name}
                </h3>
                <ArrowRight className="h-4 w-4 text-[#C2A77D] transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 border border-[#49392E] px-8 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]"
          >
            <span>View All Categories</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: THE MAISON EDIT (ASYMMETRICAL MAGAZINE LAYOUT)
      ====================================================================== */}
      {leadEdit && (
        <section
          id="maison-edit"
          aria-labelledby="maison-edit-heading"
          className="border-t border-[#D2C0A8]/70 bg-[#EDE5D8]/45 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#D2C0A8] pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="editorial-label text-[#7A6350]">
                  Featured Dispatches
                </p>
                <h2
                  id="maison-edit-heading"
                  className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
                >
                  The Maison Edit
                </h2>
              </div>
              <Link
                href="#latest-articles"
                className="text-[11px] tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 hover:text-[#242220]"
              >
                All Published Stories
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Large Lead Featured Article */}
              <article className="lg:col-span-7">
                <Link href={`/articles/${leadEdit.slug}`} className="block">
                  <EditorialImage
                    imageUrl={leadEdit.heroImage}
                    alt={leadEdit.heroImageAlt}
                    sourceType={leadEdit.heroImageSourceType}
                    destinationPath={`/articles/${leadEdit.slug}`}
                    pinterestDescription={leadEdit.pinterest.pinDescription}
                    utmCampaign={leadEdit.pinterest.utmCampaign}
                    utmContent={leadEdit.pinterest.utmContent}
                    aspectClass="aspect-[4/5]"
                    quality={70}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                </Link>
                <div className="mt-6">
                  <Link
                    href={`/categories/${leadEdit.categorySlug}`}
                    className="editorial-label text-[#7A6350] hover:text-[#49392E]"
                  >
                    {leadEdit.categoryName}
                  </Link>
                  <h3 className="mt-2.5 font-headline text-3xl leading-snug text-[#242220] sm:text-4xl">
                    <Link
                      href={`/articles/${leadEdit.slug}`}
                      className="transition-colors hover:text-[#7A6350]"
                    >
                      {leadEdit.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#49392E]/85 sm:text-base">
                    {leadEdit.excerpt}
                  </p>
                  <Link
                    href={`/articles/${leadEdit.slug}`}
                    className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 hover:text-[#242220]"
                  >
                    <span>Read Feature</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C2A77D]" />
                  </Link>
                </div>
              </article>

              {/* Supporting Articles Column */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                {supportingEdits.map((art) => (
                  <article
                    key={art.id}
                    className="grid grid-cols-12 items-start gap-5 border-b border-[#D2C0A8] pb-8 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={`/articles/${art.slug}`}
                      className="col-span-5 block"
                    >
                      <EditorialImage
                        imageUrl={art.heroImage}
                        alt={art.heroImageAlt}
                        sourceType={art.heroImageSourceType}
                        destinationPath={`/articles/${art.slug}`}
                        pinterestDescription={art.pinterest.pinDescription}
                        utmCampaign={art.pinterest.utmCampaign}
                        utmContent={art.pinterest.utmContent}
                        aspectClass="aspect-[2/3]"
                        quality={70}
                        sizes="(max-width: 1024px) 40vw, 18vw"
                      />
                    </Link>
                    <div className="col-span-7">
                      <Link
                        href={`/categories/${art.categorySlug}`}
                        className="editorial-label text-[#7A6350] hover:text-[#49392E]"
                      >
                        {art.categoryName}
                      </Link>
                      <h3 className="mt-2 font-headline text-xl leading-snug text-[#242220]">
                        <Link
                          href={`/articles/${art.slug}`}
                          className="transition-colors hover:text-[#7A6350]"
                        >
                          {art.title}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#49392E]/85 sm:text-sm">
                        {art.excerpt}
                      </p>
                      <Link
                        href={`/articles/${art.slug}`}
                        className="mt-4 inline-block text-[11px] tracking-[0.16em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-6 hover:text-[#242220]"
                      >
                        Read Article
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <AdSlot
        slot="betweenHomepageSections"
        settings={siteSettings}
        className="mx-auto max-w-7xl px-4"
      />

      {/* =====================================================================
          SECTION 6: LUXURY DINING ROOM COLLECTION (10 DISTINCT STYLES)
      ====================================================================== */}
      <section
        id="dining-collection"
        aria-labelledby="dining-collection-heading"
        className="border-t border-[#D2C0A8]/70 bg-[#F8F5EE] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D2C0A8] pb-8 md:flex-row md:items-end">
            <div>
              <p className="editorial-label text-[#7A6350]">
                Signature Portfolio · Five of Ten Styles
              </p>
              <h2
                id="dining-collection-heading"
                className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
              >
                The Luxury Dining Room Collection
              </h2>
            </div>
            <Link
              href="/articles/10-breathtaking-luxury-dining-room-ideas"
              className="text-[11px] tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 hover:text-[#242220]"
            >
              Read Full 10-Style Guide
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
            {diningTenStyles.map((item) => (
              <article key={item.id} className="flex flex-col">
                <Link href={item.destinationUrl} className="block">
                  <EditorialImage
                    imageUrl={item.imageUrl}
                    alt={item.imageAlt}
                    sourceType={item.imageSourceType}
                    destinationPath={item.destinationUrl}
                    pinterestDescription={item.pinterestCaption}
                    utmCampaign={item.utmCampaign}
                    utmContent={item.utmContent}
                    aspectClass="aspect-[2/3]"
                    quality={70}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    plateTitle={item.title}
                    plateSubtitle={item.description}
                  />
                </Link>
                <div className="mt-4">
                  <p className="editorial-label text-[#7A6350]">
                    {item.styleTag}
                  </p>
                  <h3 className="mt-1.5 font-headline text-lg leading-snug text-[#242220]">
                    <Link
                      href={item.destinationUrl}
                      className="transition-colors hover:text-[#7A6350]"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#49392E]/85">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: LUXURY FOR LESS (ATTAINABLE ELEGANCE)
      ====================================================================== */}
      <section
        id="luxury-for-less"
        aria-labelledby="luxury-for-less-heading"
        className="border-t border-[#D2C0A8]/70 bg-[#49392E] py-20 text-[#F8F5EE] sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="editorial-label text-[#C2A77D]">
                Attainable Elegance
              </p>
              <h2
                id="luxury-for-less-heading"
                className="mt-3 font-headline text-3xl leading-tight text-[#FFFFFF] sm:text-4xl"
              >
                Luxury for Less
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#EDE5D8]/90 sm:text-base">
                True polish rarely depends on an unlimited budget. Thoughtful
                drapery height, cohesive 2700K lighting, and edited natural
                materials transform ordinary rooms into serene sanctuaries.
              </p>
              <div className="mt-8">
                <Link
                  href="/articles/7-affordable-ways-make-home-look-expensive"
                  className="inline-block border border-[#C2A77D] bg-[#C2A77D] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#242220] uppercase transition-colors hover:bg-[#EDE5D8]"
                >
                  Read the Attainable Luxury Guide
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              {LUXURY_FOR_LESS_TOPICS.slice(0, 4).map((topic) => (
                <Link
                  key={topic.title}
                  href={topic.href}
                  className="group border border-[#C2A77D]/35 bg-[#242220]/35 p-6 transition-colors hover:border-[#C2A77D] hover:bg-[#242220]/60"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-headline text-xl text-[#FFFFFF]">
                      {topic.title}
                    </h3>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#C2A77D] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#EDE5D8]/85">
                    {topic.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8: COLOUR PALETTE INSPIRATION
      ====================================================================== */}
      <InteractiveColourPalettes palettes={colourPalettes} />

      {/* =====================================================================
          SECTION 9: LATEST ARTICLES
      ====================================================================== */}
      <LatestArticlesGrid
        articles={publishedArticles.slice(0, 12).map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          categorySlug: a.categorySlug,
          categoryName: a.categoryName,
          publishedAt: a.publishedAt,
          heroImage: a.heroImage,
          heroImageAlt: a.heroImageAlt,
          heroImageSourceType: a.heroImageSourceType,
          pinDescription: a.pinterest.pinDescription,
          utmCampaign: a.pinterest.utmCampaign,
          utmContent: a.pinterest.utmContent,
        }))}
        pageSize={6}
      />

      {/* =====================================================================
          SECTION 10: PINTEREST COMMUNITY
      ====================================================================== */}
      <section
        id="pinterest-community"
        aria-labelledby="pinterest-heading"
        className="border-t border-[#D2C0A8]/70 bg-[#EDE5D8]/60 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="editorial-label text-[#7A6350]">
              Curated Visual Archive
            </p>
            <h2
              id="pinterest-heading"
              className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
            >
              Find Your Next Home Inspiration
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#49392E]/85 sm:text-base">
              Explore our collection of luxury interiors, elegant decorating
              ideas and timeless home inspiration on Pinterest.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            {pinterestGallery.map((pin) => (
              <Link
                key={pin.id}
                href={pin.destinationUrl}
                className="group block"
              >
                <EditorialImage
                  imageUrl={pin.imageUrl}
                  alt={pin.imageAlt}
                  sourceType={pin.imageSourceType}
                  destinationPath={pin.destinationUrl}
                  pinterestDescription={pin.pinterestCaption}
                  utmCampaign={pin.utmCampaign}
                  utmContent={pin.utmContent}
                  aspectClass="aspect-[2/3]"
                  quality={70}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 15vw"
                />
                <p className="mt-2.5 text-[11px] tracking-[0.12em] text-[#7A6350] uppercase">
                  {pin.styleTag}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href={siteSettings.pinterestProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 border border-[#49392E] bg-[#49392E] px-8 py-4 text-[11px] font-medium tracking-[0.18em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
            >
              <PinterestIcon className="h-4 w-4 text-[#C2A77D]" />
              <span>Follow Maison Élégance on Pinterest</span>
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 11: NEWSLETTER
      ====================================================================== */}
      <NewsletterSection settings={siteSettings} />
    </div>
  );
}
