import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description:
    "The page you requested could not be found on Maison Élégance. Explore our luxury interior design archive instead.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-[#F8F5EE] px-4 py-20 text-center">
      <div className="max-w-lg border border-[#D2C0A8] bg-[#EDE5D8]/50 p-10 sm:p-14">
        <p className="editorial-label text-[#947B69]">404 · Page Not Found</p>
        <h1 className="mt-3 font-headline text-4xl text-[#242220] sm:text-5xl">
          This Salon Is Quiet
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#49392E]/85">
          The page or article you requested could not be found or has not yet
          been published. Explore our curated rooms and editorial archive below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="border border-[#49392E] bg-[#49392E] px-6 py-3 text-[11px] tracking-[0.16em] text-[#F8F5EE] uppercase hover:bg-[#242220]"
          >
            Return Home
          </Link>
          <Link
            href="/search"
            className="border border-[#D2C0A8] bg-[#F8F5EE] px-6 py-3 text-[11px] tracking-[0.16em] text-[#49392E] uppercase hover:border-[#49392E]"
          >
            Search Archive
          </Link>
        </div>
      </div>
    </div>
  );
}
