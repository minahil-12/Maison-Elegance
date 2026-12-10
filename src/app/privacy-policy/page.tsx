import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { buildAbsoluteUrl } from "@/lib/pinterest";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Maison Élégance detailing newsletter subscriptions, contact forms, analytics, cookies, and future advertising disclosures.",
  alternates: { canonical: buildAbsoluteUrl("/privacy-policy") },
};

export default function PrivacyPolicyPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="editorial-label text-[#947B69]">Legal Notice</p>
        <h1 className="mt-2 font-headline text-4xl text-[#242220]">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-[#947B69]">
          Draft for Owner Legal Review · Last updated December 2026
        </p>

        <div className="mt-8 border border-[#C2A77D]/60 bg-[#EDE5D8]/60 p-5 text-xs leading-relaxed text-[#49392E]">
          <strong>Owner Review Notice:</strong> This policy reflects the
          technical integrations built into Maison Élégance. Please review and
          adapt with your legal counsel for your specific jurisdiction (GDPR,
          UK GDPR, CCPA/CPRA) prior to public launch.
        </div>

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
                consent timestamp to send editorial dispatches via our
                configured email provider.
              </li>
              <li>
                <strong>Contact Form Submissions:</strong> When you contact us
                via the Contact page, we collect your name, email address,
                subject, and message solely to respond to your inquiry.
              </li>
              <li>
                <strong>Analytics & Technical Logs:</strong> Standard server
                request metadata and, only where you opt in via our cookie
                banner, privacy-conscious analytics (such as Google Analytics 4
                with IP anonymisation or cookie-free Plausible Analytics).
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
              4. Future Advertising & Affiliate Links
            </h2>
            <p className="mt-2">
              Display advertising (such as Google AdSense) is currently disabled
              by default. Should advertising or clearly labelled affiliate links
              be enabled in the future, this policy and our Cookie Policy will
              be updated accordingly and consent choices respected.
            </p>
          </section>

          <section>
            <h2 className="font-headline text-2xl text-[#242220]">
              5. Your Rights
            </h2>
            <p className="mt-2">
              You may withdraw newsletter consent at any time using the
              unsubscribe link in our emails, decline non-essential cookies via
              our Cookie Policy controls, or request access or deletion of
              personal data by emailing {siteSettings.contactEmail}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
