import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Cookie Policy",
  description: "Cookie Policy explaining essential storage, consent preferences, optional analytics, and future advertising cookies on Maison Élégance.",
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">Transparency</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Cookie Policy
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 30 December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <p>
            Maison Élégance keeps tracking minimal. Essential storage runs
            the site; analytics and advertising cookies are used only with
            the consent described below.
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
            Google Analytics 4 scripts load only after you choose
            &ldquo;Accept All&rdquo; in our consent banner. Selecting
            &ldquo;Essential Only&rdquo; prevents Google Analytics and
            advertising scripts from loading. Analytics cookies set by
            Google (such as _ga) distinguish visitors and sessions and
            typically expire after up to two years.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            3. Advertising Cookies (Google AdSense & Third Parties)
          </h2>
          <p>
            Where display advertising is shown on this site, Google AdSense
            and other third-party vendors may place and read cookies and
            similar technologies on your browser, and may use web beacons
            or IP addresses to collect information as a result of ad
            serving. These cookies are used to serve and personalise ads,
            measure performance and prevent fraud. You can opt out of
            personalised advertising through Google Ads Settings
            (adssettings.google.com) or the industry opt-out pages at
            aboutads.info and youronlinechoices.eu, and you can block or
            delete cookies in your browser settings at any time. Choosing
            &ldquo;Essential Only&rdquo; in our banner prevents advertising
            scripts from loading on this site.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            4. Questions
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
