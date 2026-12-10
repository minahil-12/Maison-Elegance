import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Cookie Policy explaining essential storage, consent preferences, optional analytics, and future advertising cookies on Maison Élégance.",
  alternates: { canonical: buildAbsoluteUrl("/cookie-policy") },
};

export default function CookiePolicyPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#947B69]">Transparency</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Cookie Policy
        </h1>
        <p className="mt-3 text-xs text-[#947B69]">
          Draft for Owner Review · Last updated December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <p>
            Maison Élégance keeps tracking minimal. We do not deploy
            advertising cookies unless display advertising is explicitly enabled
            by the publisher and accepted by you.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            1. Essential Storage & Authentication
          </h2>
          <p>
            We store your cookie preference (<code>maison_cookie_consent</code>)
            in local browser storage so you are not prompted repeatedly.
            Editorial administrators receive a secure HTTP-only session cookie (
            <code>maison_cms_session</code>) strictly for CMS authentication.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            2. Analytics Cookies (Opt-In Only)
          </h2>
          <p>
            When Google Analytics 4 is configured by the publisher, its scripts
            are loaded only after you choose &ldquo;Accept All&rdquo; in our
            consent banner. Selecting &ldquo;Essential Only&rdquo; prevents
            Google Analytics and advertising scripts from loading.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            3. Questions
          </h2>
          <p>
            Contact {siteSettings.contactEmail} with any questions regarding
            cookies or consent settings.
          </p>
        </div>
      </div>
    </div>
  );
}
