"use client";

import { useState } from "react";
import { Check, Link2, Mail } from "lucide-react";
import { PinterestIcon } from "./PinterestIcon";
import { buildAbsoluteUrl, buildPinterestSaveIntentUrl } from "@/lib/pinterest";
import { trackEvent } from "@/lib/analytics";

interface ShareControlsProps {
  title: string;
  slug: string;
  imageUrl?: string;
  description: string;
  utmCampaign?: string;
}

export function ShareControls({
  title,
  slug,
  imageUrl,
  description,
  utmCampaign,
}: ShareControlsProps) {
  const [copied, setCopied] = useState(false);
  const articlePath = `/articles/${slug}`;
  const canonicalUrl = buildAbsoluteUrl(articlePath);

  function copyLink() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(canonicalUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const pinUrl = imageUrl
    ? buildPinterestSaveIntentUrl({
        imageUrl,
        destinationPath: articlePath,
        description,
        utmCampaign,
        utmContent: "article_share_bar",
      })
    : null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="editorial-label text-[#947B69]">Share</span>

      {pinUrl && (
        <a
          href={pinUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("pinterest_save_click", {
              destination: articlePath,
              content: "share_bar",
            })
          }
          className="inline-flex items-center gap-1.5 border border-[#C2A77D] bg-[#49392E] px-3.5 py-2 text-[11px] tracking-[0.14em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
        >
          <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
          <span>Save to Pinterest</span>
        </a>
      )}

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2 text-[11px] tracking-[0.14em] text-[#49392E] uppercase transition-colors hover:border-[#49392E]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#C2A77D]" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 text-[#947B69]" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(canonicalUrl)}`}
        className="inline-flex items-center gap-1.5 border border-[#D2C0A8] bg-[#F8F5EE] px-3.5 py-2 text-[11px] tracking-[0.14em] text-[#49392E] uppercase transition-colors hover:border-[#49392E]"
      >
        <Mail className="h-3.5 w-3.5 text-[#947B69]" />
        <span>Email</span>
      </a>
    </div>
  );
}
