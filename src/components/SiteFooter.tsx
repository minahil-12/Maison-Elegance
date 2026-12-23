"use client";

import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { PinterestIcon } from "./PinterestIcon";
import { trackEvent } from "@/lib/analytics";
import type { SiteSettings } from "@/lib/cms/types";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#D2C0A8] bg-[#EDE5D8] text-[#49392E]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-3">
            <div className="flex items-center gap-3">
              <BrandLogo
                monogramUrl={settings.monogramUrl}
                variant="monogram"
              />
              <BrandLogo
                logoUrl={settings.logoUrl}
                variant="compact"
                showTagline
              />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#49392E]/85">
              {settings.description}
            </p>
            <div className="mt-6">
              <a
                href={settings.pinterestProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("pinterest_profile_click", { location: "footer" })
                }
                className="inline-flex items-center gap-2 border border-[#C2A77D] bg-[#F8F5EE] px-4 py-2.5 text-[11px] tracking-[0.16em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]"
              >
                <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
                <span>Pinterest · {settings.pinterestHandle}</span>
              </a>
            </div>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-2">
            <p className="editorial-label text-[#947B69]">Interiors</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/categories/luxury-living-rooms"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Luxury Living Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/elegant-bedrooms"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Elegant Bedrooms
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-dining-rooms"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Luxury Dining Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/modern-luxury-kitchens"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Modern Kitchens
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-bathrooms"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Spa Bathrooms
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/interior-colour-palettes"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Colour Palettes
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-on-a-budget"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Luxury on a Budget
                </Link>
              </li>
            </ul>
          </div>


          {/* Explore Column: every populated indexable category is linked
              sitewide so new hubs are discoverable, not orphaned. */}
          <div className="md:col-span-3">
            <p className="editorial-label text-[#947B69]">Explore Interiors</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/categories/elegant-home-offices"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Elegant Home Offices
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-dressing-rooms"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Dressing Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/neutral-home-decor"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Neutral Home Decor
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/coffee-table-styling"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Coffee Table Styling
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/architectural-interior-details"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Architectural Details
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/elegant-hallways-and-staircases"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Hallways & Staircases
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/home-libraries-and-reading-corners"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Libraries & Reading Corners
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/analog-collections"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Analog Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/fireplace-and-mantel-styling"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Fireplace & Mantel Styling
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/natural-materials-and-textures"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Natural Materials & Textures
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/courtyards-and-indoor-gardens"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Courtyards & Indoor Gardens
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-lighting-and-chandeliers"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Lighting & Chandeliers
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/entertaining-details"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Entertaining Details
                </Link>
              </li>
              <li>
                <Link
                  href="/categories/luxury-home-exteriors"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Luxury Home Exteriors
                </Link>
              </li>
            </ul>
          </div>

          {/* Publication Column */}
          <div className="md:col-span-2">
            <p className="editorial-label text-[#947B69]">Publication</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-policy"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Search Archive
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Legal Column */}
          <div className="md:col-span-2">
            <p className="editorial-label text-[#947B69]">
              Legal & Disclosures
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-use"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate-disclosure"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Affiliate Disclosure
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="champagne-rule my-10" />

        <div className="flex flex-col items-start justify-between gap-4 text-xs text-[#947B69] sm:flex-row sm:items-center">
          <p>
            © {year} {settings.copyrightName}. All rights reserved.
          </p>
          <p className="tracking-[0.14em] uppercase">
            {settings.tagline} · Independent Interior Design Publication
          </p>
        </div>
      </div>
    </footer>
  );
}
