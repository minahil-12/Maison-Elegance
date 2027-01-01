"use client";

import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { PinterestIcon } from "./PinterestIcon";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { trackEvent } from "@/lib/analytics";
import type { SiteSettings } from "@/lib/cms/types";
import type { NavCategory } from "./SiteHeader";

interface SiteFooterProps {
  settings: SiteSettings;
  categories: NavCategory[];
}

export function SiteFooter({ settings, categories }: SiteFooterProps) {
  const year = new Date().getFullYear();
  // Generated from CMS data (populated + indexable only): every
  // live hub is linked sitewide, including the newest ones that a
  // hardcoded list kept missing.
  const half = Math.ceil(categories.length / 2);
  const categoryColumns = [categories.slice(0, half), categories.slice(half)];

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

          {/* Category columns, generated from CMS data */}
          {categoryColumns.map((column, colIdx) => (
            <div
              key={colIdx}
              className={colIdx === 0 ? "md:col-span-2" : "md:col-span-3"}
            >
              <p className="editorial-label text-[#7A6350]">
                {colIdx === 0 ? "Interiors" : "Explore Interiors"}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/categories/${cat.slug}`}
                      className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                    >
                      {cat.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Publication Column */}
          <div className="md:col-span-2">
            <p className="editorial-label text-[#7A6350]">Publication</p>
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
                  href="/articles"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  All Articles
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/authors"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Authors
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
            <p className="editorial-label text-[#7A6350]">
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
                  href="/copyright"
                  className="hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4"
                >
                  Copyright &amp; Image Ownership
                </Link>
              </li>
              <li>
                <CookieSettingsButton className="cursor-pointer hover:text-[#242220] hover:underline decoration-[#C2A77D] underline-offset-4" />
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

        <div className="flex flex-col items-start justify-between gap-4 text-xs text-[#7A6350] sm:flex-row sm:items-center">
          <p>
            © 2026–{year} {settings.copyrightName}. All rights reserved.
            {" · "}
            <a
              href={`mailto:${settings.contactEmail}`}
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              {settings.contactEmail}
            </a>
          </p>
          <p className="tracking-[0.14em] uppercase">
            {settings.tagline} · Independent Interior Design Publication
          </p>
          <p>
            Our interior images are AI-generated conceptual
            visualisations created for Maison Élégance — design studies,
            not photographs of completed homes.{" "}
            <Link
              href="/copyright"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Copyright &amp; image ownership
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
