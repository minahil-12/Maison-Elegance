import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildStaticPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Privacy Policy",
  description: "Privacy Policy for Maison Élégance detailing newsletter subscriptions, contact forms, analytics, cookies, and future advertising disclosures.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#7A6350]">Legal Notice</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-[#7A6350]">
          Last updated 1 January 2027
        </p>


        <div className="mt-10 space-y-8 text-sm leading-[1.85] text-[#49392E] sm:text-base">
          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              1. Who We Are
            </h2>
            <p className="mt-2">
              Maison Élégance (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;)
              operates an independent interior design and home decor digital
              publication. Questions regarding this policy may be directed to{" "}
              <a
                href={`mailto:${siteSettings.contactEmail}`}
                className="underline decoration-[#C2A77D] underline-offset-4"
              >
                {siteSettings.contactEmail}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              2. Information We Collect
            </h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                <strong>Newsletter Subscriptions:</strong> When you subscribe
                and provide explicit consent, we collect your email address and
                consent timestamp to send editorial dispatches. Email
                subscriptions are offered only when a provider is active on
                the site; if no signup form is shown, we collect no
                newsletter data.
              </li>
              <li>
                <strong>Contact Form Submissions:</strong> When you contact us
                via the Contact page, we collect your name, email address,
                subject, and message solely to respond to your inquiry.
              </li>
              <li>
                <strong>Analytics & Technical Logs:</strong> Standard server
                request metadata (processed by our hosting provider to serve
                and secure the site) and, only where you switch on
                &ldquo;Analytics cookies&rdquo; in our consent banner,
                Google Analytics 4 measurement of pages viewed, approximate
                location, device type and referral source. Analytics and
                advertising are separate choices; &ldquo;Essential
                Only&rdquo; prevents both from loading.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              3. Pinterest & Outbound Links
            </h2>
            <p className="mt-2">
              Our articles and galleries include Pinterest Save buttons and links
              to our Pinterest profile. Clicking a Save button opens Pinterest
              in a new tab under Pinterest&rsquo;s own privacy policy. We append
              standard UTM query parameters to measure referral performance
              without identifying individual visitors.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              4. Advertising, Google AdSense & Affiliate Links
            </h2>
            <p className="mt-2">
              This site may display advertising served by Google AdSense
              and other third-party advertising partners. Third-party
              vendors, including Google, use cookies and similar
              technologies to serve ads based on your prior visits to this
              and other websites, to measure ad performance, and to limit
              how often you see the same ad. Google&rsquo;s use of
              advertising cookies enables it and its partners to serve ads
              based on your visit to this site and other sites on the
              Internet. Advertising scripts load only where you have
              switched on &ldquo;Advertising cookies&rdquo; in our consent
              banner; that choice is separate from analytics, is remembered
              for six months, and can be withdrawn at any time via
              &ldquo;Cookie Settings&rdquo; in the footer. Third-party ad
              serving may also use web beacons and IP addresses, as described
              in our{" "}
              <a href="/cookie-policy" className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">
                Cookie Policy
              </a>
              . You may opt out of personalised advertising at any time
              through{" "}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                Google Ads Settings
              </a>
              , through the industry opt-out pages at{" "}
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
              , or by blocking or deleting cookies in your browser;
              non-personalised ads may still be shown. Clearly labelled
              affiliate links may also appear in some guides, as explained
              in our{" "}
              <a href="/affiliate-disclosure" className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">
                Affiliate Disclosure
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              5. Your Rights
            </h2>
            <p className="mt-2">
              You may withdraw newsletter consent at any time using the
              unsubscribe link in our emails; change or withdraw analytics
              or advertising cookie consent at any time via &ldquo;Cookie
              Settings&rdquo; in the footer or on our Cookie Policy page
              (withdrawing stops those scripts loading here, though it does
              not delete cookies already set in your browser); or request
              access to, correction of, or deletion of personal data we hold
              about you by emailing{" "}
              <a href={`mailto:${siteSettings.contactEmail}`} className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]">
                {siteSettings.contactEmail}
              </a>
              . Contact-form
              messages are kept only as long as needed to handle your
              inquiry and any follow-up.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
