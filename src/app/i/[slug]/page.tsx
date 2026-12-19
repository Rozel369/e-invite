import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Loader2, CalendarX2 } from "lucide-react";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { formatWeddingDateEn } from "@/lib/date/format";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { InvitationRow } from "@/lib/supabase/types";
import { LiveInvitationClient } from "@/components/invitation/LiveInvitationClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("invitations")
      .select("groom_en, bride_en, event_date, venue_name")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (data) {
      const dateStr = formatWeddingDateEn(String(data.event_date));
      const title = `${data.groom_en} & ${data.bride_en} — Wedding Invitation`;
      const description = `${dateStr} • ${data.venue_name}`;
      return {
        title,
        description,
        robots: { index: false, follow: false },
        openGraph: { title, description, type: "website" },
        twitter: { card: "summary_large_image", title, description },
      };
    }
  }

  return {
    title: {
      absolute: `Wedding Invitation | ${BRAND.name}`,
    },
    description: "Bilingual Khmer & English digital wedding invitation.",
    robots: { index: false, follow: false },
  };
}

function isInvitationExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() < new Date().getTime();
}

async function LiveInvitationLoader({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const invitedGuestName =
    typeof resolvedSearch.to === "string" && resolvedSearch.to.trim()
      ? resolvedSearch.to.trim().slice(0, 100)
      : null;

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    notFound();
  }

  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const invitation = data as InvitationRow;

  if (isInvitationExpired(invitation.expires_at)) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-gold/30 bg-ivory p-8 shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
            <CalendarX2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
            Invitation Expired
          </h1>
          <p className="mt-1 font-khmer text-xs text-gold-dark">
            តំណភ្ជាប់ធៀបការនេះបានផុតកំណត់ហើយ
          </p>
          <p className="mt-3 text-sm text-muted leading-relaxed">
            The hosting period for {invitation.groom_en} &amp;{" "}
            {invitation.bride_en}&apos;s wedding invitation has ended.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-emerald px-6 py-2.5 text-xs font-semibold text-ivory hover:bg-emerald-soft transition-colors"
          >
            Return to {BRAND.name}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <LiveInvitationClient
      invitation={invitation}
      invitedGuestName={invitedGuestName}
    />
  );
}

export default function LiveInvitationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-3 text-muted">
          <Loader2 className="h-7 w-7 animate-spin text-gold-dark" />
          <p className="text-xs font-medium font-khmer">
            កំពុងបើកធៀបការ... / Loading invitation...
          </p>
        </div>
      }
    >
      <LiveInvitationLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
