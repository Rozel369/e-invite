import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { isAdminUser, isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { OrderRsvpRow } from "@/lib/supabase/types";
import { buildPrefillFromOrder } from "@/lib/invitations/order-parser";
import { InvitationEditorClient } from "@/components/admin/invitation-editor/InvitationEditorClient";

export const metadata: Metadata = {
  title: `New Live Invitation | ${BRAND.name} Admin`,
  robots: { index: false, follow: false, nocache: true },
};

async function NewInvitationGate({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;
  const nextPath = orderId
    ? `/admin/invitations/new?orderId=${encodeURIComponent(orderId)}`
    : "/admin/invitations/new";

  if (!isSupabaseConfigured()) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminUser(user)) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  let orderPrefill = null;
  if (orderId) {
    const { data: orderData } = await supabase
      .from("orders_rsvps")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (orderData) {
      orderPrefill = buildPrefillFromOrder(orderData as OrderRsvpRow);
    }
  }

  return (
    <InvitationEditorClient
      mode="create"
      orderPrefill={orderPrefill}
    />
  );
}

export default function NewInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-3 text-muted">
          <Loader2 className="h-6 w-6 animate-spin text-emerald" />
          <p className="text-xs font-medium">Loading invitation editor...</p>
        </div>
      }
    >
      <NewInvitationGate searchParams={searchParams} />
    </Suspense>
  );
}
