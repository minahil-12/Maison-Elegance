import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  logoUrl?: string;
  monogramUrl?: string;
  variant?: "masthead" | "compact" | "monogram";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export function BrandLogo({
  logoUrl,
  monogramUrl,
  variant = "masthead",
  showTagline = false,
  href = "/",
  className = "",
}: BrandLogoProps) {
  const content =
    variant === "monogram" ? (
      monogramUrl ? (
        <Image
          src={monogramUrl}
          alt="Maison Élégance ME Monogram"
          width={48}
          height={48}
          unoptimized
          className="h-11 w-11 object-contain"
        />
      ) : (
        <span
          aria-label="Maison Élégance Monogram"
          className="inline-flex h-10 w-10 items-center justify-center border border-[#C2A77D] bg-[#F8F5EE] font-headline text-sm tracking-[0.14em] text-[#49392E]"
        >
          ME
        </span>
      )
    ) : logoUrl ? (
      <Image
        src={logoUrl}
        alt="Maison Élégance — Interiors, Style, Inspiration"
        width={240}
        height={136}
        unoptimized
        className={
          variant === "compact"
            ? "h-12 w-auto object-contain"
            : "h-16 w-auto object-contain sm:h-20"
        }
        priority={variant === "masthead"}
      />
    ) : (
      <span className="inline-flex flex-col items-center text-center">
        <span
          className={`font-headline tracking-[0.22em] text-[#242220] uppercase ${
            variant === "compact"
              ? "text-base sm:text-lg"
              : "text-xl sm:text-2xl lg:text-[1.65rem]"
          }`}
        >
          Maison Élégance
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] tracking-[0.3em] text-[#947B69] uppercase">
            The Art of Living Well
          </span>
        )}
      </span>
    );

  if (!href) {
    return <span className={className}>{content}</span>;
  }

  return (
    <Link
      href={href}
      className={`inline-flex items-center focus-visible:outline-[#C2A77D] ${className}`}
      aria-label="Maison Élégance Home"
    >
      {content}
    </Link>
  );
}
