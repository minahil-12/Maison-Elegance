import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminCredentials, isAdminAuthenticated } from "@/lib/cms/auth";
import { readCMSDatabase, readSubmissions } from "@/lib/cms/store";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editorial CMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  const db = readCMSDatabase();
  const submissions = readSubmissions();
  const { isUsingDefaultPassword } = getAdminCredentials();

  return (
    <AdminDashboard
      initialDb={db}
      initialSubmissions={submissions}
      isUsingDefaultPassword={isUsingDefaultPassword}
    />
  );
}
