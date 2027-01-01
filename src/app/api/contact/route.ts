import { NextRequest, NextResponse } from "next/server";
import { appendSubmission, readCMSDatabase } from "@/lib/cms/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Field limits, mirrored by maxLength on the client form.
const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringField(
  body: Record<string, unknown>,
  key: string
): string | null {
  const value = body[key];
  if (value === undefined) return "";
  return typeof value === "string" ? value : null;
}

export async function POST(req: NextRequest) {
  try {
    const rawBody: unknown = await req.json();
    if (!isRecord(rawBody)) {
      return NextResponse.json(
        { ok: false, message: "Invalid contact submission." },
        { status: 400 }
      );
    }
    const body = rawBody;

    const nameField = stringField(body, "name");
    const emailField = stringField(body, "email");
    const subjectField = stringField(body, "subject");
    const messageField = stringField(body, "message");
    const websiteField = stringField(body, "website");
    const loadedAt =
      typeof body.loadedAt === "number" && Number.isFinite(body.loadedAt)
        ? body.loadedAt
        : undefined;

    if (
      nameField === null ||
      emailField === null ||
      subjectField === null ||
      messageField === null ||
      websiteField === null ||
      (body.loadedAt !== undefined && loadedAt === undefined)
    ) {
      return NextResponse.json(
        { ok: false, message: "Invalid contact submission." },
        { status: 400 }
      );
    }

    // Honeypot: answer with the same generic success a real
    // submission gets, so bots learn nothing about the trap.
    if (websiteField.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        message:
          "Thank you. Your inquiry has been forwarded to the Maison Élégance editorial desk.",
      });
    }

    if (loadedAt && Date.now() - loadedAt < 1200) {
      return NextResponse.json(
        { ok: false, message: "Please take a moment before submitting." },
        { status: 400 }
      );
    }

    const name = nameField.trim().replace(/[\r\n]+/g, " ");
    const email = emailField.trim().toLowerCase();
    const subject = subjectField.trim().replace(/[\r\n]+/g, " ");
    const message = messageField.trim();

    if (
      name.length < 2 ||
      name.length > LIMITS.name ||
      email.length > LIMITS.email ||
      !EMAIL_RE.test(email) ||
      subject.length < 2 ||
      subject.length > LIMITS.subject ||
      message.length < 10 ||
      message.length > LIMITS.message
    ) {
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

    // Verified sender once the domain is set up in Resend; until
    // then Resend's onboarding sender is the fallback.
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();
    const from =
      fromEmail && fromEmail.includes("@")
        ? fromEmail
        : "Maison Élégance <onboarding@resend.dev>";

    if (process.env.RESEND_API_KEY && forwardTo) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [forwardTo],
            reply_to: email,
            subject: `[Maison Élégance Contact] ${subject}`,
            text: `From: ${name} <${email}>\n\n${message}`,
          }),
        });
        if (res.ok) {
          providerStatus = "resend:delivered";
        } else {
          // Status only: never log the API key, the message, or
          // the reader's details.
          console.error(
            `[contact] Resend delivery failed with status ${res.status}`
          );
        }
      } catch {
        console.error("[contact] Resend delivery request failed");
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
