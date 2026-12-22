import { NextRequest, NextResponse } from "next/server";
import { appendSubmission } from "@/lib/cms/store";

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
    if (email.length > 254) {
      return NextResponse.json(
        { ok: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }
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
          { ok: false, configured: true, message: "Subscription could not be completed. Please try again later." },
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
          { ok: false, configured: true, message: "Subscription could not be completed. Please try again later." },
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

    if (provider === "buttondown" && process.env.BUTTONDOWN_API_KEY) {
      // No `type` field: Buttondown applies double opt-in by default, so
      // the subscriber stays unactivated until they confirm by email.
      const r = await fetch("https://api.buttondown.com/v1/subscribers", {
        method: "POST",
        headers: {
          Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}`,
          "Content-Type": "application/json",
          "X-Buttondown-Collision-Behavior": "add",
        },
        body: JSON.stringify({
          email_address: email,
          metadata: { source: "maison-elegance-website" },
        }),
      });
      if (!r.ok) {
        return NextResponse.json(
          { ok: false, configured: true, message: "Subscription could not be completed. Please try again later." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "buttondown:pending-confirmation",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Almost there — please check your inbox and confirm your subscription to Maison Élégance.",
      });
    }

    if (
      provider === "mailchimp" &&
      process.env.MAILCHIMP_API_KEY &&
      process.env.MAILCHIMP_AUDIENCE_ID
    ) {
      const dc =
        process.env.MAILCHIMP_SERVER_PREFIX?.trim() ||
        process.env.MAILCHIMP_API_KEY.split("-").pop();
      const r = await fetch(
        `https://${dc}.api.mailchimp.com/3.0/lists/${process.env.MAILCHIMP_AUDIENCE_ID}/members`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`maison:${process.env.MAILCHIMP_API_KEY}`).toString("base64")}`,
            "Content-Type": "application/json",
          },
          // "pending" = double opt-in confirmation email.
          body: JSON.stringify({ email_address: email, status: "pending" }),
        }
      );
      if (!r.ok && r.status !== 400) {
        return NextResponse.json(
          { ok: false, configured: true, message: "Subscription could not be completed. Please try again later." },
          { status: 502 }
        );
      }
      appendSubmission({
        id: `sub-${Date.now()}`,
        type: "newsletter",
        email,
        consent: true,
        providerStatus: "mailchimp:pending-confirmation",
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({
        ok: true,
        configured: true,
        message: "Almost there — please check your inbox and confirm your subscription to Maison Élégance.",
      });
    }

    // No email provider configured yet — never fake success, and never
    // show developer/configuration details to readers.
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Our newsletter is opening shortly. Please check back soon — in the meantime, new stories are published here and on Pinterest every week.",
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
