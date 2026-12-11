import type { Metadata } from "next";

// The login page itself is a client component ("use client"), so it
// cannot export metadata. This server layout adds the noindex guard
// for /admin/login (robots.txt Disallow: /admin is the other layer).
export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
