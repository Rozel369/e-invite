import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { isAdminUser, isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  InvitationGuestRow,
  InvitationRow,
  RsvpRow,
} from "@/lib/supabase/types";
import { InvitationEditorClient } from "@/components/admin/invitation-editor/InvitationEditorClient";

export const metadata: Metadata = {
  title: `Edit Live Invitation | ${BRAND.name} Admin`,
  robots: { index: false, follow: false, nocache: true },
};

async function EditInvitationGate({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const nextPath = `/admin/invitations/${encodeURIComponent(id)}`;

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

  const [invRes, rsvpsRes, guestsRes] = await Promise.all([
    supabase.from("invitations").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("rsvps")
      .select("*")
      .eq("invitation_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("invitation_guests")
      .select("*")
      .eq("invitation_id", id)
      .order("created_at", { ascending: true }),
  ]);

  if (invRes.error || !invRes.data) {
    notFound();
  }

  const guestTableMissing = Boolean(
    guestsRes.error &&
      guestsRes.error.message.toLowerCase().includes("invitation_guests")
  );

  return (
    <InvitationEditorClient
      mode="edit"
      initialInvitation={invRes.data as InvitationRow}
      initialRsvps={(rsvpsRes.data ?? []) as RsvpRow[]}
      initialGuests={
        guestTableMissing ? [] : ((guestsRes.data ?? []) as InvitationGuestRow[])
      }
      guestTableMissing={guestTableMissing}
    />
  );
}

export default function EditInvitationPage({
  params,
}: {
  params: Promise<{ id: string }>;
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
      <EditInvitationGate params={params} />
    </Suspense>
  );
}
