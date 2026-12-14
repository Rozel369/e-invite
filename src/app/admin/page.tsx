import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Studio | E-Invite",
  description:
    "Manage wedding invitation templates, pricing packages, site settings, and customer orders.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
