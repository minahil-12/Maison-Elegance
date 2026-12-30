"use client";

import Image from "next/image";
import { Bookmark } from "lucide-react";
import { buildPinterestSaveIntentUrl } from "@/lib/pinterest";
import { trackEvent } from "@/lib/analytics";
import type { ImageSourceType } from "@/lib/cms/types";

interface PinterestSaveButtonProps {
  imageUrl: string;
  destinationPath: string;
  description: string;
  utmCampaign?: string;
  utmContent?: string;
  className?: string;
}

export function PinterestSaveButton({
  imageUrl,
  destinationPath,
  description,
  utmCampaign,
  utmContent,
  className = "",
}: PinterestSaveButtonProps) {
  if (!imageUrl) return null;

  const pinIntentUrl = buildPinterestSaveIntentUrl({
    imageUrl,
    destinationPath,
    description,
    utmCampaign,
    utmContent,
  });

  // A <button>, not an <a>: card templates wrap EditorialImage in a
  // link to the article/category, and an anchor inside an anchor is
  // invalid HTML — the browser parser closes the outer link early,
  // breaking the card layout and hydration. stopPropagation keeps a
  // Save tap from also navigating to the wrapped card's destination.
  return (
    <button
      type="button"
      aria-label={`Save to Pinterest: ${description}`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        trackEvent("pinterest_save_click", {
          destination: destinationPath,
          campaign: utmCampaign || "editorial",
          content: utmContent || "image",
        });
        window.open(pinIntentUrl, "_blank", "noopener,noreferrer");
      }}
      className={`inline-flex cursor-pointer items-center gap-1.5 border border-[#C2A77D]/70 bg-[#242220]/90 px-3 py-1.5 text-[11px] font-medium tracking-[0.16em] text-[#F8F5EE] uppercase backdrop-blur-xs transition-all duration-300 hover:bg-[#49392E] hover:border-[#C2A77D] ${className}`}
    >
      <Bookmark className="h-3 w-3 text-[#C2A77D]" strokeWidth={1.75} />
      <span>Save</span>
    </button>
  );
}

interface EditorialImageProps {
  imageUrl?: string;
  alt: string;
  caption?: string;
  sourceType?: ImageSourceType;
  destinationPath: string;
  pinterestDescription?: string;
  utmCampaign?: string;
  utmContent?: string;
  aspectClass?: string;
  priority?: boolean;
  sizes?: string;
  showCaption?: boolean;
  // Optional fallback plate details when owner photography is not yet uploaded
  plateTitle?: string;
  plateSubtitle?: string;
  plateSwatches?: string[];
}

export function EditorialImage({
  imageUrl,
  alt,
  caption,
  sourceType = "conceptual_ai",
  destinationPath,
  pinterestDescription,
  utmCampaign,
  utmContent,
  aspectClass = "aspect-[2/3]",
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  showCaption = false,
  plateTitle,
  plateSubtitle,
  plateSwatches = ["#F8F5EE", "#D2C0A8", "#C2A77D", "#49392E"],
}: EditorialImageProps) {
  if (!imageUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden border border-[#D2C0A8]/80 bg-[#EDE5D8]/70 ${aspectClass}`}
      >
        <div className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-[#C2A77D]/40 pb-3">
            <span className="editorial-label text-[#7A6350]">
              Material Folio
            </span>
            <span className="editorial-label text-[#7A6350]">
              Maison Élégance
            </span>
          </div>

          <div className="my-auto py-4">
            <p className="font-headline text-xl leading-snug text-[#242220] sm:text-2xl">
              {plateTitle || alt}
            </p>
            {plateSubtitle && (
              <p className="mt-2 text-xs leading-relaxed text-[#49392E]/85 sm:text-sm">
                {plateSubtitle}
              </p>
            )}
            <div className="mt-5 flex items-center gap-2">
              {plateSwatches.map((hex) => (
                <span
                  key={hex}
                  title={hex}
                  className="h-7 w-7 border border-[#49392E]/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="border-t border-[#C2A77D]/40 pt-3">
            <p className="text-[11px] tracking-[0.14em] text-[#7A6350] uppercase">
              From the Maison Élégance Material Folio
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <figure className="group relative w-full">
      <div
        className={`editorial-image-zoom relative w-full overflow-hidden bg-[#EDE5D8] ${aspectClass}`}
      >
        <Image
          src={imageUrl}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />

        {sourceType === "conceptual_ai" && (
          <span className="absolute bottom-3 left-3 z-10 bg-[#242220]/85 px-2 py-1 text-[9px] font-medium tracking-[0.14em] text-[#F8F5EE] uppercase backdrop-blur-xs">
            AI-generated conceptual visualisation
          </span>
        )}

        {/* Desktop hover Save button; mobile accessible corner Save button */}
        <div className="pointer-events-auto absolute top-3 right-3 z-10 opacity-95 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <PinterestSaveButton
            imageUrl={imageUrl}
            destinationPath={destinationPath}
            description={pinterestDescription || alt}
            utmCampaign={utmCampaign}
            utmContent={utmContent}
          />
        </div>
      </div>

      {showCaption && (caption || sourceType === "conceptual_ai") && (
        <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2 text-xs leading-relaxed text-[#7A6350]">
          <span>{caption || alt}</span>
          {sourceType === "conceptual_ai" && (
            <span className="text-[10px] tracking-[0.12em] uppercase text-[#7A6350]/80">
              AI-generated conceptual visualisation
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
