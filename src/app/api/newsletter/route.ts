import { NextRequest, NextResponse } from "next/server";
import { appendSubmission, readCMSDatabase } from "@/lib/cms/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      consent?: boolean;
      website?: string;
    };

    // Honeypot spam check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, message: "Invalid submission." },
        { status: 400 }
      );
    }

    const email = (body.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!body.consent) {
      return NextResponse.json(
        { ok: false, message: "Please confirm consent to receive editorial emails." },
        { status: 400 }
      );
    }

    const provider = (process.env.NEWSLETTER_PROVIDER || "").trim().toLowerCase();

    if (provider === "resend" && process.env.RESEND_API_KEY && process.env.RESEND_AUDIENCE_ID) {
      const r = await fetch(
        `https://api.resend.com/audiences/${process.env.RESEND_AUDIENCE_ID}/contacts`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, unsubscribed: false }),
        }
      );
      if (!r.ok) {
        return NextResponse.json(
          { ok: false, configured: true, message: "Email provider could not complete subscription. Please try again later." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "resend:subscribed",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Thank you for joining Maison Élégance. Your email has been registered.",
      });
    }

    if (provider === "mailerlite" && process.env.MAILERLITE_API_KEY) {
      const groups = process.env.MAILERLITE_GROUP_ID
        ? [process.env.MAILERLITE_GROUP_ID]
        : undefined;
      const r = await fetch("https://connect.mailerlite.com/api/subscribers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, groups }),
      });
      if (!r.ok) {
        return NextResponse.json(
          { ok: false, configured: true, message: "MailerLite subscription failed. Please try again later." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "mailerlite:subscribed",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Thank you for subscribing to Maison Élégance.",
      });
    }

    if (provider === "convertkit" && process.env.CONVERTKIT_API_KEY && process.env.CONVERTKIT_FORM_ID) {
      const r = await fetch(
        `https://api.convertkit.com/v3/forms/${process.env.CONVERTKIT_FORM_ID}/subscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: process.env.CONVERTKIT_API_KEY,
            email,
          }),
        }
      );
      if (!r.ok) {
        return NextResponse.json(
          { ok: false, configured: true, message: "ConvertKit subscription failed. Please try again later." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "convertkit:subscribed",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Thank you for subscribing to Maison Élégance.",
      });
    }

    if (provider === "webhook" && process.env.NEWSLETTER_WEBHOOK_URL) {
      const r = await fetch(process.env.NEWSLETTER_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: true, source: "maison-elegance" }),
      });
      if (!r.ok) {
        return NextResponse.json(
          { ok: false, configured: true, message: "Subscription endpoint unavailable." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "webhook:subscribed",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Thank you for subscribing to Maison Élégance.",
      });
    }

    // No email provider configured yet — NEVER return a fake success message!
    const { siteSettings } = readCMSDatabase();
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message: `Newsletter email delivery is not yet connected to a live email provider. Please configure NEWSLETTER_PROVIDER in your environment settings or write to ${siteSettings.contactEmail}.`,
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
