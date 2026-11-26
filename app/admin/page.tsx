import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminLogin from "@/components/admin/AdminLogin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Uploader",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const session = await getSession();

  if (!session) {
    return <AdminLogin />;
  }

  return <AdminDashboard adminId={session.email} />;
}
