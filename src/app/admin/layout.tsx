import type { Metadata } from "next";
import type { ReactNode } from "react";

// Admin/CMS routes must never be indexed. robots.txt also disallows
// /admin; this metadata is defence-in-depth if that rule ever changes.
export const metadata: Metadata = {
  title: "Editorial Desk",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
