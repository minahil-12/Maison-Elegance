import { NextResponse } from "next/server";
import { CMS_SESSION_COOKIE } from "@/lib/cms/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(CMS_SESSION_COOKIE);
  return res;
}
