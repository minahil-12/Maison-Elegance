import { NextRequest, NextResponse } from "next/server";
import {
  CMS_SESSION_COOKIE,
  createSessionToken,
  verifyCredentials,
} from "@/lib/cms/auth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username || "").trim();
    const password = body.password || "";

    if (!verifyCredentials(username, password)) {
      return NextResponse.json(
        { ok: false, message: "Invalid editorial credentials." },
        { status: 401 }
      );
    }

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const token = createSessionToken(username);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CMS_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Authentication error." },
      { status: 400 }
    );
  }
}
