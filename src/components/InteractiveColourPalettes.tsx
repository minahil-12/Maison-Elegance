"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { EditorialImage } from "./EditorialImage";
import type { ColourPalette } from "@/lib/cms/types";

interface InteractiveColourPalettesProps {
  palettes: ColourPalette[];
}

export function InteractiveColourPalettes({
  palettes,
}: InteractiveColourPalettesProps) {
  const [selectedSlug, setSelectedSlug] = useState(
    palettes[0]?.slug || ""
  );
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const active =
    palettes.find((p) => p.slug === selectedSlug) || palettes[0];

  function copyHex(hex: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1600);
  }

  if (!active) return null;

  return (
    <section
      id="colour-palettes"
      aria-labelledby="palettes-heading"
      className="border-t border-[#D2C0A8]/70 bg-[#EDE5D8]/55 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D2C0A8] pb-8 md:flex-row md:items-end">
          <div>
            <p className="editorial-label text-[#947B69]">
              Colour & Material Theory
            </p>
            <h2
              id="palettes-heading"
              className="mt-2 font-headline text-3xl text-[#242220] sm:text-4xl"
            >
              Colour Palette Inspiration
            </h2>
          </div>
          <Link
            href="/categories/interior-colour-palettes"
            className="text-[11px] tracking-[0.18em] text-[#49392E] uppercase underline decoration-[#C2A77D] underline-offset-8 transition-colors hover:text-[#242220]"
          >
            Explore All Palettes
          </Link>
        </div>

        {/* Interactive Palette Selector Tabs */}
        <div
          role="tablist"
          aria-label="Signature luxury interior colour palettes"
          className="mt-8 flex flex-wrap gap-2"
        >
          {palettes.map((pal) => {
            const isActive = pal.slug === active.slug;
            return (
              <button
                key={pal.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSlug(pal.slug)}
                className={`inline-flex items-center gap-2.5 border px-4 py-2.5 text-xs tracking-[0.12em] uppercase transition-colors ${
                  isActive
                    ? "border-[#49392E] bg-[#49392E] text-[#F8F5EE]"
                    : "border-[#D2C0A8] bg-[#F8F5EE] text-[#49392E] hover:border-[#C2A77D]"
                }`}
              >
                <span className="flex items-center -space-x-1">
                  {pal.swatches.slice(0, 3).map((sw) => (
                    <span
                      key={sw.hex}
                      className="h-3.5 w-3.5 border border-[#FFFFFF]/60"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </span>
                <span>{pal.name}</span>
              </button>
            );
          })}
        </div>

        {/* Active Palette Spotlight */}
        <div className="mt-10 grid grid-cols-1 items-center gap-10 border border-[#D2C0A8] bg-[#F8F5EE] p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EditorialImage
              imageUrl={active.previewImage}
              alt={active.previewImageAlt}
              destinationPath={
                active.relatedArticleSlug
                  ? `/articles/${active.relatedArticleSlug}`
                  : `/categories/${active.relatedCategorySlug}`
              }
              pinterestDescription={active.pinterestCaption}
              utmCampaign="colour_palettes"
              utmContent={active.slug}
              aspectClass="aspect-[2/3]"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>

          <div className="lg:col-span-7">
            <p className="editorial-label text-[#947B69]">{active.mood}</p>
            <h3 className="mt-2 font-headline text-3xl text-[#242220]">
              {active.name}
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#49392E]/90 sm:text-base">
              {active.description}
            </p>

            {/* Swatches Grid */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {active.swatches.map((swatch) => (
                <div
                  key={swatch.hex}
                  className="border border-[#D2C0A8]/80 bg-[#FFFFFF] p-3"
                >
                  <div
                    className="h-20 w-full border border-[#49392E]/10"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <p className="mt-3 text-xs font-medium text-[#242220]">
                    {swatch.name}
                  </p>
                  <p className="text-[11px] text-[#947B69]">{swatch.role}</p>
                  <button
                    type="button"
                    onClick={() => copyHex(swatch.hex)}
                    className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono text-[#49392E] transition-colors hover:text-[#C2A77D]"
                    title={`Copy ${swatch.hex}`}
                  >
                    <span>{swatch.hex}</span>
                    {copiedHex === swatch.hex ? (
                      <Check className="h-3 w-3 text-[#C2A77D]" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#947B69]" />
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={
                  active.relatedArticleSlug
                    ? `/articles/${active.relatedArticleSlug}`
                    : `/categories/${active.relatedCategorySlug}`
                }
                className="border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.18em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
              >
                Explore Matching Interiors
              </Link>
              <Link
                href={`/categories/${active.relatedCategorySlug}`}
                className="border border-[#D2C0A8] px-6 py-3 text-[11px] tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:border-[#49392E]"
              >
                View Category
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
