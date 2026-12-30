import { NextResponse } from "next/server";

export function GET() {
  const content = process.env.ADS_TXT_CONTENT?.trim();
  // Before an AdSense publisher ID exists there are no authorized
  // digital sellers to list; serve a valid, empty ads.txt rather
  // than a 404 or internal setup instructions.
  const body = content
    ? `${content}\n`
    : "# Maison Élégance — no authorized digital sellers are listed.\n";
  return new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
