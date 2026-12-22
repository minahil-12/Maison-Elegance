"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { trackEvent } from "@/lib/analytics";
import type { SiteSettings } from "@/lib/cms/types";

interface NewsletterSectionProps {
  settings: SiteSettings;
}

export function NewsletterSection({ settings }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "unconfigured" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !consent) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address and accept editorial updates.",
      });
      return;
    }

    setStatus({ type: "loading", message: "" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          consent,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        configured?: boolean;
        message: string;
      };

      if (res.ok && data.ok && data.configured) {
        trackEvent("newsletter_submit", { status: "subscribed" });
        setEmail("");
        setConsent(false);
        setStatus({ type: "success", message: data.message });
      } else if (data.configured === false) {
        setStatus({
          type: "unconfigured",
          message: data.message,
        });
      } else {
        setStatus({
          type: "error",
          message: data.message || "Unable to process your request right now.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "A network error occurred. Please try again shortly.",
      });
    }
  }

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="border-t border-[#D2C0A8] bg-[#F8F5EE] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <div className="mb-6 flex justify-center">
          <BrandLogo
            monogramUrl={settings.monogramUrl}
            variant="monogram"
            href=""
          />
        </div>
        <p className="editorial-label text-[#947B69]">
          The Maison Dispatch
        </p>
        <h2
          id="newsletter-heading"
          className="mt-3 font-headline text-3xl leading-tight text-[#242220] sm:text-4xl"
        >
          {settings.newsletterHeadline}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#49392E]/85 sm:text-base">
          {settings.newsletterDescription}
        </p>

        {!settings.newsletterProviderConfigured && (
          <p className="mx-auto mt-8 max-w-lg border border-[#C2A77D] bg-[#EDE5D8]/70 px-4 py-3 text-xs leading-relaxed text-[#49392E]">
            Our newsletter is opening shortly. New stories are published
            here and on Pinterest every week in the meantime.
          </p>
        )}
        <form
          onSubmit={handleSubmit}
          className={`mx-auto mt-8 max-w-lg text-left ${settings.newsletterProviderConfigured ? "" : "hidden"}`}
          aria-hidden={!settings.newsletterProviderConfigured}
        >
          {/* Honeypot field for spam protection */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3.5 text-sm text-[#242220] placeholder:text-[#947B69] focus:border-[#C2A77D] focus:outline-none"
            />
            <button
              type="submit"
              disabled={status.type === "loading"}
              className="shrink-0 border border-[#49392E] bg-[#49392E] px-7 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220] disabled:opacity-60"
            >
              {status.type === "loading" ? "Sending..." : "Subscribe"}
            </button>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#947B69]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 border-[#D2C0A8] accent-[#49392E]"
            />
            <span>
              I agree to receive editorial emails from Maison Élégance and
              have read the{" "}
              <Link
                href="/privacy-policy"
                className="text-[#49392E] underline decoration-[#C2A77D] underline-offset-4"
              >
                Privacy Policy
              </Link>
              . Unsubscribe at any time.
            </span>
          </label>

          {status.message && (
            <p
              role="status"
              aria-live="polite"
              className={`mt-4 border px-4 py-3 text-xs leading-relaxed ${
                status.type === "success"
                  ? "border-[#C2A77D] bg-[#EDE5D8] text-[#242220]"
                  : status.type === "unconfigured"
                    ? "border-[#C2A77D] bg-[#EDE5D8]/70 text-[#49392E]"
                    : "border-[#947B69] bg-[#FFFFFF] text-[#49392E]"
              }`}
            >
              {status.message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
