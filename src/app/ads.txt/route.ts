import { NextResponse } from "next/server";

export function GET() {
  const content = process.env.ADS_TXT_CONTENT?.trim();
  if (!content) {
    return new NextResponse(
      "# ads.txt is not configured yet. Add ADS_TXT_CONTENT in environment variables after AdSense approval.\n",
      {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }
    );
  }

  return new NextResponse(`${content}\n`, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
