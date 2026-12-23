"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { PinterestIcon } from "./PinterestIcon";
import { trackEvent } from "@/lib/analytics";
import type { SiteSettings } from "@/lib/cms/types";

interface SiteHeaderProps {
  settings: SiteSettings;
}

const ROOM_LINKS = [
  { label: "Living Rooms", href: "/categories/luxury-living-rooms" },
  { label: "Bedrooms", href: "/categories/elegant-bedrooms" },
  { label: "Dining Rooms", href: "/categories/luxury-dining-rooms" },
  { label: "Kitchens", href: "/categories/modern-luxury-kitchens" },
  { label: "Bathrooms", href: "/categories/luxury-bathrooms" },
  { label: "Home Offices", href: "/categories/elegant-home-offices" },
  { label: "Dressing Rooms", href: "/categories/luxury-dressing-rooms" },
  { label: "Hallways & Staircases", href: "/categories/elegant-hallways-and-staircases" },
  { label: "Libraries & Reading Corners", href: "/categories/home-libraries-and-reading-corners" },
  { label: "Entertaining Details", href: "/categories/entertaining-details" },
  { label: "Home Exteriors", href: "/categories/luxury-home-exteriors" },
];

const STYLING_LINKS = [
  { label: "Architectural Details", href: "/categories/architectural-interior-details" },
  { label: "Natural Materials", href: "/categories/natural-materials-and-textures" },
  { label: "Neutral Decor", href: "/categories/neutral-home-decor" },
  { label: "Coffee Table Styling", href: "/categories/coffee-table-styling" },
  { label: "Lighting & Chandeliers", href: "/categories/luxury-lighting-and-chandeliers" },
  { label: "Courtyards & Gardens", href: "/categories/courtyards-and-indoor-gardens" },
  { label: "Fireplace & Mantel Styling", href: "/categories/fireplace-and-mantel-styling" },
  { label: "Analog Collections", href: "/categories/analog-collections" },
];

export function SiteHeader({ settings }: SiteHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"rooms" | "styling" | null>(
    null
  );
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock background scrolling while the full-screen mobile menu is open,
  // and move focus to its close button. Restores prior styles on
  // close/unmount.
  useEffect(() => {
    if (!mobileOpen) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    mobileCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [mobileOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    trackEvent("site_search", { query: trimmed });
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#D2C0A8]/70 bg-[#F8F5EE]/97 backdrop-blur-xs">
      {/* Section 1: Thin Champagne / Ivory Announcement Bar */}
      <div className="border-b border-[#D2C0A8]/50 bg-[#EDE5D8]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center px-4 py-2 sm:grid-cols-3 sm:px-6 lg:px-8">
          <span className="hidden text-[10px] tracking-[0.2em] text-[#947B69] uppercase sm:block">
            Editorial Interior Magazine
          </span>
          <p className="text-center text-[11px] tracking-[0.22em] text-[#49392E] uppercase">
            {settings.announcementText}
          </p>
          <div className="hidden justify-end sm:flex">
            <a
              href={settings.pinterestProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("pinterest_profile_click", {
                  location: "announcement_bar",
                })
              }
              className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#49392E] uppercase transition-colors hover:text-[#947B69]"
            >
              <PinterestIcon className="h-3.5 w-3.5 text-[#C2A77D]" />
              <span>Follow on Pinterest</span>
            </a>
          </div>
        </div>
      </div>

      {/* Section 2: Editorial Masthead & Navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 items-center py-3">
          {/* Left: Mobile menu button on small screens, discreet editorial issue label on desktop */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="inline-flex h-11 w-11 items-center justify-center text-[#49392E] transition-colors hover:text-[#242220] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" strokeWidth={1.5} />
              ) : (
                <Menu className="h-6 w-6" strokeWidth={1.5} />
              )}
            </button>
            <Link
              href="/about"
              className="hidden text-[10px] tracking-[0.2em] text-[#947B69] uppercase transition-colors hover:text-[#49392E] lg:inline-block"
            >
              The Art of Living Well
            </Link>
          </div>

          {/* Center: Supplied Maison Élégance Transparent Masthead */}
          <div className="flex justify-center">
            <BrandLogo
              logoUrl={settings.logoUrl}
              variant="masthead"
              showTagline
            />
          </div>

          {/* Right: Search & Pinterest access */}
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search articles and rooms"
              aria-expanded={searchOpen}
              className="inline-flex h-10 w-10 items-center justify-center text-[#49392E] transition-colors hover:text-[#242220]"
            >
              {searchOpen ? (
                <X className="h-4.5 w-4.5" strokeWidth={1.5} />
              ) : (
                <Search className="h-4.5 w-4.5" strokeWidth={1.5} />
              )}
            </button>
            <a
              href={settings.pinterestProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Maison Élégance on Pinterest"
              onClick={() =>
                trackEvent("pinterest_profile_click", { location: "header" })
              }
              className="inline-flex h-10 w-10 items-center justify-center text-[#49392E] transition-colors hover:text-[#C2A77D]"
            >
              <PinterestIcon className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>

        {/* Desktop Secondary Navigation Row — Single-Line Balanced Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-[#D2C0A8]/50 py-3 lg:flex lg:items-center lg:justify-center lg:gap-x-3.5 xl:gap-x-6"
        >
          <Link
            href="/"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Home
          </Link>
          <Link
            href="/categories/luxury-living-rooms"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Living Rooms
          </Link>
          <Link
            href="/categories/elegant-bedrooms"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Bedrooms
          </Link>
          <Link
            href="/categories/luxury-dining-rooms"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Dining Rooms
          </Link>

          {/* Rooms Dropdown (Kitchens, Bathrooms, Home Offices, Dressing Rooms) */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("rooms")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "rooms" ? null : "rooms")
              }
              aria-expanded={openDropdown === "rooms"}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
            >
              <span>Rooms</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            {openDropdown === "rooms" && (
              <div className="absolute top-full left-0 z-50 w-56 pt-3">
                <div className="border border-[#D2C0A8] bg-[#F8F5EE] py-2 shadow-sm">
                  {ROOM_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-5 py-2 text-xs tracking-[0.12em] text-[#49392E] transition-colors hover:bg-[#EDE5D8] hover:text-[#242220]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Home Styling Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("styling")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown(openDropdown === "styling" ? null : "styling")
              }
              aria-expanded={openDropdown === "styling"}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
            >
              <span>Home Styling</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            {openDropdown === "styling" && (
              <div className="absolute top-full left-0 z-50 w-60 pt-3">
                <div className="border border-[#D2C0A8] bg-[#F8F5EE] py-2 shadow-sm">
                  {STYLING_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-5 py-2 text-xs tracking-[0.12em] text-[#49392E] transition-colors hover:bg-[#EDE5D8] hover:text-[#242220]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/categories/interior-colour-palettes"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Colour Palettes
          </Link>
          <Link
            href="/categories/luxury-on-a-budget"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Luxury on a Budget
          </Link>
          <Link
            href="/categories/courtyards-and-indoor-gardens"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Outdoor Living
          </Link>
          <Link
            href="/categories/fireplace-and-mantel-styling"
            className="whitespace-nowrap text-[10px] tracking-[0.11em] text-[#49392E] uppercase transition-colors hover:text-[#C2A77D] xl:text-[11px] xl:tracking-[0.16em]"
          >
            Seasonal Decor
          </Link>
        </nav>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#D2C0A8]/60 bg-[#EDE5D8]/80 px-4 py-5 sm:px-6">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-3 border-b border-[#49392E]/40 pb-2"
          >
            <Search className="h-4 w-4 text-[#947B69]" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dining rooms, quiet luxury, colour palettes..."
              aria-label="Search Maison Élégance"
              className="w-full bg-transparent text-sm text-[#242220] placeholder:text-[#947B69] focus:outline-none"
            />
            <button
              type="submit"
              className="border border-[#49392E] bg-[#49392E] px-4 py-1.5 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220]"
            >
              Search
            </button>
          </form>
        </div>
      )}

    </header>

      {/*
        Mobile Navigation — full-screen overlay.
        Rendered OUTSIDE <header> on purpose: the header uses
        backdrop-blur, and backdrop-filter makes an element the
        containing block for fixed-position descendants. Inside the
        header, `fixed inset-0` resolved against the header strip
        instead of the viewport, clipping the menu to the top of
        the screen on phones.
      */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="mobile-menu-overlay fixed inset-0 z-[100] flex h-[100dvh] w-[100vw] max-w-none lg:hidden"
        >
          <div className="relative flex h-full w-full flex-col overflow-y-auto overscroll-contain bg-[#F8F5EE] px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))]">
            <div className="flex items-center justify-between border-b border-[#D2C0A8]/60 pb-4">
              <div onClick={() => setMobileOpen(false)}>
                <BrandLogo
                  logoUrl={settings.logoUrl}
                  variant="compact"
                  href="/"
                />
              </div>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center text-[#49392E]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-5 flex items-center gap-2 border border-[#D2C0A8] bg-[#FFFFFF] px-3 py-2"
            >
              <Search className="h-4 w-4 text-[#947B69]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search interiors..."
                aria-label="Search Maison Élégance"
                className="w-full bg-transparent text-base text-[#242220] placeholder:text-[#947B69] focus:outline-none"
              />
            </form>

            <div className="mt-6 space-y-6">
              <div>
                <p className="editorial-label mb-2 text-[#947B69]">Explore</p>
                <div className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    Home
                  </Link>
                  <Link
                    href="/categories/interior-colour-palettes"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    Colour Palettes
                  </Link>
                  <Link
                    href="/categories/luxury-on-a-budget"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    Luxury on a Budget
                  </Link>
                  <Link
                    href="/categories/courtyards-and-indoor-gardens"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    Outdoor Living
                  </Link>
                  <Link
                    href="/categories/fireplace-and-mantel-styling"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    Seasonal Decor
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 text-base text-[#242220]"
                  >
                    About
                  </Link>
                </div>
              </div>

              <div className="border-t border-[#D2C0A8]/60 pt-4">
                <p className="editorial-label mb-2 text-[#947B69]">
                  By Room
                </p>
                <div className="space-y-1">
                  {ROOM_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-3 text-base text-[#49392E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#D2C0A8]/60 pt-4">
                <p className="editorial-label mb-2 text-[#947B69]">
                  Home Styling
                </p>
                <div className="space-y-1">
                  {STYLING_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block py-3 text-base text-[#49392E]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#D2C0A8]/60 pt-4">
                <a
                  href={settings.pinterestProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("pinterest_profile_click", {
                      location: "mobile_menu",
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-2 border border-[#49392E] bg-[#49392E] px-4 py-3 text-xs tracking-[0.16em] text-[#F8F5EE] uppercase"
                >
                  <PinterestIcon className="h-4 w-4 text-[#C2A77D]" />
                  <span>Follow on Pinterest</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
