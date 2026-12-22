import type { Metadata } from "next";
import { readCMSDatabase } from "@/lib/cms/store";
import { ContactForm } from "@/components/ContactForm";
import { buildStaticPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildStaticPageMetadata({
  title: "Contact",
  description:
    "Contact the Maison Élégance editorial desk for press inquiries, brand partnerships, corrections and reader correspondence about our interior design stories.",
  path: "/contact",
});

export default function ContactPage() {
  const { siteSettings } = readCMSDatabase();

  return (
    <div className="bg-[#F8F5EE] py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#D2C0A8] pb-10 text-center">
          <p className="editorial-label text-[#947B69]">Correspondence</p>
          <h1 className="mt-3 font-headline text-4xl text-[#242220] sm:text-5xl">
            Contact Maison Élégance
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#49392E]/85 sm:text-base">
            For editorial inquiries, image licensing questions, or brand
            collaborations, write to our desk below or email{" "}
            <a
              href={`mailto:${siteSettings.contactEmail}`}
              className="underline decoration-[#C2A77D] underline-offset-4"
            >
              {siteSettings.contactEmail}
            </a>
            .
          </p>
        </div>

        <div className="mt-12 border border-[#D2C0A8] bg-[#EDE5D8]/45 p-6 sm:p-10">
          <ContactForm contactEmail={siteSettings.contactEmail} />
        </div>
      </div>
    </div>
  );
}
