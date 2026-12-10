import crypto from "node:crypto";
import { cookies } from "next/headers";

export const CMS_SESSION_COOKIE = "maison_cms_session";

function getSessionSecret(): string {
  const configured = process.env.CMS_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  // Deterministic local dev fallback derived from workspace secret;
  // production deployments should always set CMS_SESSION_SECRET.
  return crypto
    .createHash("sha256")
    .update(`maison-elegance-local-dev-${process.cwd()}`)
    .digest("hex");
}

export function getAdminCredentials() {
  return {
    username: process.env.CMS_ADMIN_USERNAME?.trim() || "editor",
    password:
      process.env.CMS_ADMIN_PASSWORD?.trim() || "MaisonElegance2026!",
    isUsingDefaultPassword: !process.env.CMS_ADMIN_PASSWORD?.trim(),
  };
}

export function verifyCredentials(username: string, password: string): boolean {
  const creds = getAdminCredentials();
  const userMatch =
    username.length === creds.username.length &&
    crypto.timingSafeEqual(
      Buffer.from(username),
      Buffer.from(creds.username)
    );
  const passMatch =
    password.length === creds.password.length &&
    crypto.timingSafeEqual(
      Buffer.from(password),
      Buffer.from(creds.password)
    );
  return userMatch && passMatch;
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): {
  valid: boolean;
  username?: string;
} {
  if (!token || !token.includes(".")) return { valid: false };
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  if (sig.length !== expectedSig.length) return { valid: false };
  const sigOk = crypto.timingSafeEqual(
    Buffer.from(sig),
    Buffer.from(expectedSig)
  );
  if (!sigOk) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as { u: string; exp: number };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return { valid: false };
    }
    return { valid: true, username: parsed.u };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(CMS_SESSION_COOKIE)?.value;
  return verifySessionToken(token).valid;
}
