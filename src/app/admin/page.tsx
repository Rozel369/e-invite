import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { isAdminUser, isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { BRAND } from "@/lib/brand";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: `${BRAND.name} Admin Studio`,
  description:
    "Manage wedding invitation templates, pricing packages, site settings, and customer orders.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

async function AdminGate() {
  if (!isSupabaseConfigured()) {
    redirect("/login?next=/admin");
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/login?next=/admin");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    redirect("/login?next=/admin");
  }

  return <AdminDashboardClient initialAdminEmail={user.email ?? null} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-3 text-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND.assets.iconTransparent}
            alt={BRAND.name}
            width={44}
            height={42}
            className="h-10 w-auto object-contain"
          />
          <Loader2 className="h-5 w-5 animate-spin text-emerald" />
          <p className="text-sm font-medium">Verifying {BRAND.name} Admin session...</p>
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
