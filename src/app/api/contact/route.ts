import { NextRequest, NextResponse } from "next/server";
import { appendSubmission, readCMSDatabase } from "@/lib/cms/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      subject?: string;
      message?: string;
      website?: string;
      loadedAt?: number;
    };

    // Honeypot & fast-bot timing check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: false, message: "Spam protection triggered." },
        { status: 400 }
      );
    }

    if (body.loadedAt && Date.now() - body.loadedAt < 1200) {
      return NextResponse.json(
        { ok: false, message: "Please take a moment before submitting." },
        { status: 400 }
      );
    }

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const subject = (body.subject || "").trim();
    const message = (body.message || "").trim();

    if (name.length < 2 || !EMAIL_RE.test(email) || subject.length < 2 || message.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please complete all fields with a valid email and message (minimum 10 characters).",
        },
        { status: 400 }
      );
    }

    const { siteSettings } = readCMSDatabase();
    const forwardTo =
      process.env.CONTACT_FORWARD_TO?.trim() || siteSettings.contactEmail;

    let providerStatus = "saved:cms-inbox";

    if (process.env.RESEND_API_KEY && forwardTo) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `Maison Élégance <onboarding@resend.dev>`,
            to: [forwardTo],
            reply_to: email,
            subject: `[Maison Élégance Contact] ${subject}`,
            text: `From: ${name} <${email}>\n\n${message}`,
          }),
        });
        if (res.ok) {
          providerStatus = "resend:delivered";
        }
      } catch {
        // Fallback to CMS inbox log
      }
    }

    const saved = appendSubmission({
      id: `msg-${Date.now()}`,
      type: "contact",
      name,
      email,
      subject,
      message,
      providerStatus,
      createdAt: new Date().toISOString(),
    });

    if (!saved && providerStatus !== "resend:delivered") {
      return NextResponse.json(
        {
          ok: false,
          message: `Contact storage is currently read-only and email forwarding is not yet configured. Please email ${siteSettings.contactEmail} directly.`,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        providerStatus === "resend:delivered"
          ? "Thank you. Your inquiry has been forwarded to the Maison Élégance editorial desk."
          : "Thank you. Your message has been logged in the Maison Élégance editorial inbox.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid contact submission." },
      { status: 400 }
    );
  }
}
