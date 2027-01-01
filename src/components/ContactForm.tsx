"use client";

import { useState } from "react";
import Link from "next/link";

export function ContactForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loadedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    text: string;
    mailtoHref?: string;
  }>({ type: "idle", text: "" });

  // Prefilled direct-email fallback, offered when the form backend
  // is unavailable (503) or unreachable, so the reader's words are
  // never lost. Body is capped to stay within mailto URL limits.
  function buildMailtoHref() {
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      message.slice(0, 1500),
    ].join("\n");
    return `mailto:${contactEmail}?subject=${encodeURIComponent(
      subject || "Maison Élégance inquiry"
    )}&body=${encodeURIComponent(body)}`;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: "loading", text: "" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website: honeypot,
          loadedAt,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      if (res.ok && data.ok) {
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
        setStatus({ type: "success", text: data.message });
      } else {
        setStatus({
          type: "error",
          text: data.message || "Unable to send your message.",
          ...(res.status === 503 ? { mailtoHref: buildMailtoHref() } : {}),
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "A network error occurred. Your message has not been sent yet — you can send it directly by email instead:",
        mailtoHref: buildMailtoHref(),
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Honeypot anti-spam */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="editorial-label block text-[#7A6350]"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#242220] focus:border-[#C2A77D] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="editorial-label block text-[#7A6350]"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#242220] focus:border-[#C2A77D] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="editorial-label block text-[#7A6350]"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          autoComplete="off"
          required
          maxLength={150}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Editorial inquiry, press, or partnership"
          className="mt-2 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#242220] placeholder:text-[#7A6350]/60 focus:border-[#C2A77D] focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="editorial-label block text-[#7A6350]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={5000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-2 w-full border border-[#D2C0A8] bg-[#FFFFFF] px-4 py-3 text-sm text-[#242220] focus:border-[#C2A77D] focus:outline-none"
        />
      </div>

      <p className="text-xs leading-relaxed text-[#49392E]/85">
        We use the name, email address, subject and message you send only
        to read and reply to your inquiry, and keep them only as long as
        needed for that correspondence. We do not add you to a mailing list
        or share your details for marketing. See our{" "}
        <Link
          href="/privacy-policy"
          className="underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
        >
          Privacy Policy
        </Link>
        .
      </p>

      <button
        type="submit"
        disabled={status.type === "loading"}
        className="border border-[#49392E] bg-[#49392E] px-8 py-3.5 text-[11px] font-medium tracking-[0.18em] text-[#F8F5EE] uppercase transition-colors hover:bg-[#242220] disabled:opacity-60"
      >
        {status.type === "loading" ? "Sending..." : "Send Inquiry"}
      </button>

      <div aria-live="polite" aria-atomic="true">
        {status.text && (
          <p
            role="status"
            className={`border px-4 py-3 text-xs leading-relaxed ${
              status.type === "success"
                ? "border-[#C2A77D] bg-[#EDE5D8] text-[#242220]"
                : "border-[#7A6350] bg-[#FFFFFF] text-[#49392E]"
            }`}
          >
            {status.text}{" "}
            {status.mailtoHref && (
              <a
                href={status.mailtoHref}
                className="font-medium underline decoration-[#C2A77D] underline-offset-4 hover:text-[#242220]"
              >
                Email {contactEmail} directly
              </a>
            )}
          </p>
        )}
      </div>
    </form>
  );
}
