"use client";

import { Bookmark } from "lucide-react";
import { buildPinterestSaveIntentUrl } from "@/lib/pinterest";
import { trackEvent } from "@/lib/analytics";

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

