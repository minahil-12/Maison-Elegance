import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";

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
          Last updated 1 January 2027
        </p>

        <div className="mt-8 space-y-6 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <p>
            Maison Élégance keeps tracking minimal. Essential storage runs
            the site. Analytics and advertising cookies are separate,
            optional choices in our consent banner: neither type of script
            loads unless you switch that purpose on, and you can change or
            withdraw either choice at any time with the Cookie Settings
            control in the footer or below. A choice is remembered for six
            months, after which we ask again.
          </p>
          <p>
            <CookieSettingsButton className="cursor-pointer border border-[#49392E] px-4 py-2 text-[11px] tracking-[0.16em] text-[#49392E] uppercase transition-colors hover:bg-[#49392E] hover:text-[#F8F5EE]" />
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            1. Essential Storage & Authentication
          </h2>
          <p>
            We store your consent choice — which purposes you allowed and
            when — in your browser&rsquo;s local storage under the key{" "}
            <code>maison_cookie_consent</code>, so you are not prompted on
            every visit. This is local storage, not a cookie, and it is not
            sent to advertisers. A secure, HTTP-only session cookie is used
            strictly to keep authorised editors signed in to our content
            system; it plays no part in analytics or advertising.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            2. Analytics Cookies (Opt-In Only)
          </h2>
          <p>
            Google Analytics 4 loads only if you switch on
            &ldquo;Analytics cookies&rdquo; (or choose &ldquo;Accept
            All&rdquo;) in our consent banner. &ldquo;Essential Only&rdquo;
            and switching analytics off prevent it from loading. Analytics
            cookies set by Google (such as <code>_ga</code> and{" "}
            <code>_ga_*</code>) distinguish visitors and sessions and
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
            personalised advertising through{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              Google Ads Settings
            </a>{" "}
            or the industry opt-out pages at{" "}
            <a
              href="https://optout.aboutads.info"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              aboutads.info
            </a>{" "}
            and{" "}
            <a
              href="https://www.youronlinechoices.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              youronlinechoices.eu
            </a>
            , and you can block or delete cookies in your browser settings
            at any time. Advertising scripts load only if you switch on
            &ldquo;Advertising cookies&rdquo; (or choose &ldquo;Accept
            All&rdquo;); &ldquo;Essential Only&rdquo; prevents them from
            loading on this site. Google explains{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
            >
              how it uses data from partner sites
            </a>
            .
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            4. Changing or Withdrawing Consent
          </h2>
          <p>
            Use &ldquo;Cookie Settings&rdquo; in the footer or the button at
            the top of this page to reopen your choices, switch analytics or
            advertising off, or select &ldquo;Essential Only&rdquo;.
            Withdrawing a purpose stops that type of script loading on this
            site from then on. It does not delete cookies Google may already
            have set in your browser; you can delete those, and opt out of
            personalised advertising, through your browser settings and the
            Google and industry opt-out pages named above.
          </p>

          <h2 className="font-headline text-2xl text-[#242220]">
            5. What Is Stored
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <code>maison_cookie_consent</code> — Maison Élégance, local
              storage, remembers your analytics/advertising choices for six
              months. Essential.
            </li>
            <li>
              <code>_ga</code>, <code>_ga_*</code> — Google Analytics,
              distinguishes visitors and sessions, up to two years. Only
              with analytics consent.
            </li>
            <li>
              Advertising cookies set by Google AdSense and its partners —
              serve, personalise and measure ads and prevent fraud;
              durations vary by cookie. Only with advertising consent, and
              only where advertising is enabled on the site.
            </li>
          </ul>

          <h2 className="font-headline text-2xl text-[#242220]">
            6. Questions
          </h2>
          <p>
            Contact{" "}
            <a href={`mailto:${siteSettings.contactEmail}`} className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">
              {siteSettings.contactEmail}
            </a>{" "}
            with any questions regarding cookies or consent settings.
          </p>
        </div>
      </div>
    </div>
  );
}
