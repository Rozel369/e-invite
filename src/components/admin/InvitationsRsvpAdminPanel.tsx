"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  ExternalLink,
  Copy,
  Check,
  Download,
  Trash2,
  Loader2,
  Users,
  Link2,
  Globe,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { PREVIEW_SLUGS, PREVIEW_TEMPLATES } from "@/data/preview-templates";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { InvitationRow, RsvpRow } from "@/lib/supabase/types";

/**
 * Neutralizes spreadsheet formula injection (CSV cells starting with =, +, -, @, tab, or CR).
 */
function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface InvitationsRsvpAdminPanelProps {
  mode: "invitations" | "rsvps";
  invitations: InvitationRow[];
  rsvps: RsvpRow[];
  onInvitationsChange: (next: InvitationRow[]) => void;
  onRsvpsChange: (next: RsvpRow[]) => void;
}

export function InvitationsRsvpAdminPanel({
  mode,
  invitations,
  rsvps,
  onInvitationsChange,
  onRsvpsChange,
}: InvitationsRsvpAdminPanelProps) {
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [guestLabelByInvite, setGuestLabelByInvite] = useState<
    Record<string, string>
  >({});

  // Create form fields
  const [slug, setSlug] = useState("");
  const [templateSlug, setTemplateSlug] = useState<string>("angkor-heritage");
  const [packageTier, setPackageTier] = useState<
    "Basic" | "Premium" | "VIP Custom"
  >("Premium");
  const [groomEn, setGroomEn] = useState("");
  const [brideEn, setBrideEn] = useState("");
  const [groomKh, setGroomKh] = useState("");
  const [brideKh, setBrideKh] = useState("");
  const [eventDate, setEventDate] = useState("2027-02-14");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("Phnom Penh, Cambodia");
  const [isPublished, setIsPublished] = useState(true);

  // RSVP filter
  const [selectedInvitationId, setSelectedInvitationId] =
    useState<string>("all");

  const rsvpCountsByInvitation = useMemo(() => {
    const map = new Map<string, { responses: number; headcount: number }>();
    for (const r of rsvps) {
      const curr = map.get(r.invitation_id) ?? { responses: 0, headcount: 0 };
      curr.responses += 1;
      if (r.status === "attending") curr.headcount += r.guest_count;
      map.set(r.invitation_id, curr);
    }
    return map;
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    if (selectedInvitationId === "all") return rsvps;
    return rsvps.filter((r) => r.invitation_id === selectedInvitationId);
  }, [rsvps, selectedInvitationId]);

  const totalAttendingResponses = filteredRsvps.filter(
    (r) => r.status === "attending"
  ).length;
  const totalHeadcount = filteredRsvps
    .filter((r) => r.status === "attending")
    .reduce((sum, r) => sum + r.guest_count, 0);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }

    const cleanSlug = slugify(slug || `${groomEn}-${brideEn}`);
    if (!cleanSlug || cleanSlug.length < 2) {
      setError("Please enter a valid URL slug (letters, numbers, hyphens).");
      return;
    }

    const months = packageTier === "Basic" ? 6 : 12;
    const baseDate = new Date(`${eventDate}T00:00:00Z`);
    const expiresAt = new Date(
      Date.UTC(
        baseDate.getUTCFullYear(),
        baseDate.getUTCMonth() + months,
        baseDate.getUTCDate()
      )
    ).toISOString();

    setSaving(true);
    const { data, error: insertError } = await supabase
      .from("invitations")
      .insert({
        slug: cleanSlug,
        template_slug: templateSlug,
        package_tier: packageTier,
        groom_en: groomEn.trim(),
        bride_en: brideEn.trim(),
        groom_kh: groomKh.trim(),
        bride_kh: brideKh.trim(),
        event_date: eventDate,
        venue_name: venueName.trim(),
        venue_address: venueAddress.trim(),
        is_published: isPublished,
        expires_at: expiresAt,
      })
      .select()
      .single();
    setSaving(false);

    if (insertError) {
      setError(insertError.message || "Failed to create invitation.");
      return;
    }

    onInvitationsChange([data as InvitationRow, ...invitations]);
    setCreating(false);
    setSlug("");
    setGroomEn("");
    setBrideEn("");
    setGroomKh("");
    setBrideKh("");
    setVenueName("");
  };

  const handleTogglePublished = async (inv: InvitationRow) => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    const { data, error: updErr } = await supabase
      .from("invitations")
      .update({ is_published: !inv.is_published })
      .eq("id", inv.id)
      .select()
      .single();
    if (!updErr && data) {
      onInvitationsChange(
        invitations.map((row) =>
          row.id === inv.id ? (data as InvitationRow) : row
        )
      );
    }
  };

  const handleDeleteInvitation = async (inv: InvitationRow) => {
    if (
      !window.confirm(
        `Delete invitation "/i/${inv.slug}" and all its RSVPs? This cannot be undone.`
      )
    ) {
      return;
    }
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    const { error: delErr } = await supabase
      .from("invitations")
      .delete()
      .eq("id", inv.id);
    if (!delErr) {
      onInvitationsChange(invitations.filter((row) => row.id !== inv.id));
      onRsvpsChange(rsvps.filter((r) => r.invitation_id !== inv.id));
    }
  };

  const handleDeleteRsvp = async (rsvpId: string) => {
    if (!window.confirm("Delete this RSVP entry?")) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    const { error: delErr } = await supabase
      .from("rsvps")
      .delete()
      .eq("id", rsvpId);
    if (!delErr) {
      onRsvpsChange(rsvps.filter((r) => r.id !== rsvpId));
    }
  };

  const handleExportCsv = () => {
    const invMap = new Map(invitations.map((i) => [i.id, i]));
    const header = [
      "Invitation Slug",
      "Couple",
      "Guest Name",
      "Status",
      "Guest Count",
      "Personalized ?to=",
      "Wish Message",
      "Submitted At",
    ].join(",");

    const lines = filteredRsvps.map((r) => {
      const inv = invMap.get(r.invitation_id);
      return [
        csvCell(inv?.slug ?? ""),
        csvCell(inv ? `${inv.groom_en} & ${inv.bride_en}` : ""),
        csvCell(r.guest_name),
        csvCell(r.status),
        csvCell(r.guest_count),
        csvCell(r.invited_guest_label ?? ""),
        csvCell(r.wish_message ?? ""),
        csvCell(r.created_at),
      ].join(",");
    });

    const csv = [header, ...lines].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anhcheunh-rsvps-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (mode === "rsvps") {
    const invMap = new Map(invitations.map((i) => [i.id, i]));
    return (
      <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              Live Guest RSVPs
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Private guest responses submitted on{" "}
              <code className="font-mono">/i/[slug]</code> invitations.{" "}
              <strong className="text-charcoal">
                {totalAttendingResponses} attending • {totalHeadcount} total
                guests
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedInvitationId}
              onChange={(e) => setSelectedInvitationId(e.target.value)}
              className="rounded-full border border-gold/30 bg-cream px-3.5 py-2 text-xs font-medium text-charcoal focus:border-gold focus:outline-none"
            >
              <option value="all">All Invitations ({rsvps.length})</option>
              {invitations.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.groom_en} &amp; {inv.bride_en} (/i/{inv.slug})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRsvps.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light hover:bg-charcoal-soft disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5 text-gold" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gold/20 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <th className="py-3 pr-4">Invitation</th>
                <th className="py-3 px-4">Guest Name</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Guests</th>
                <th className="py-3 px-4">Wish</th>
                <th className="py-3 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/15 text-sm">
              {filteredRsvps.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm text-muted"
                  >
                    No guest RSVPs recorded yet.
                  </td>
                </tr>
              ) : (
                filteredRsvps.map((r) => {
                  const inv = invMap.get(r.invitation_id);
                  return (
                    <tr key={r.id} className="hover:bg-cream/60">
                      <td className="py-3 pr-4 text-xs">
                        <p className="font-semibold text-charcoal">
                          {inv
                            ? `${inv.groom_en} & ${inv.bride_en}`
                            : "Unknown"}
                        </p>
                        {inv && (
                          <p className="font-mono text-[10px] text-muted">
                            /i/{inv.slug}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-charcoal">
                        {r.guest_name}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                            r.status === "attending"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-stone-100 text-stone-700 border-stone-200"
                          }`}
                        >
                          {r.status === "attending" ? "Attending" : "Declined"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums">
                        {r.guest_count}
                      </td>
                      <td className="py-3 px-4 text-xs text-muted max-w-[260px] truncate font-khmer">
                        {r.wish_message || "—"}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDeleteRsvp(r.id)}
                          aria-label={`Delete RSVP from ${r.guest_name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-charcoal">
            Live Couple Invitations
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Create and publish real{" "}
            <code className="font-mono">/i/[slug]</code> pages with RSVP storage
            and personalized <code className="font-mono">?to=</code> guest
            links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-gold-light hover:bg-charcoal-soft"
        >
          <Plus className="h-4 w-4 text-gold" />
          <span>{creating ? "Close Form" : "New Live Invitation"}</span>
        </button>
      </div>

      {creating && (
        <form
          onSubmit={handleCreateInvitation}
          className="rounded-2xl border border-gold/30 bg-cream p-5 space-y-4"
        >
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Groom Name (EN)"
              value={groomEn}
              onChange={(e) => {
                setGroomEn(e.target.value);
                if (!slug) setSlug(slugify(`${e.target.value}-${brideEn}`));
              }}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Bride Name (EN)"
              value={brideEn}
              onChange={(e) => {
                setBrideEn(e.target.value);
                if (!slug) setSlug(slugify(`${groomEn}-${e.target.value}`));
              }}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="ឈ្មោះកូនកំលោះ (KH)"
              value={groomKh}
              onChange={(e) => setGroomKh(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-khmer"
            />
            <input
              type="text"
              placeholder="ឈ្មោះកូនក្រមុំ (KH)"
              value={brideKh}
              onChange={(e) => setBrideKh(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-khmer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="URL slug (e.g. dara-bopha)"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs font-mono"
            />
            <select
              value={templateSlug}
              onChange={(e) => setTemplateSlug(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            >
              {PREVIEW_SLUGS.map((s) => (
                <option key={s} value={s}>
                  {PREVIEW_TEMPLATES[s].name}
                </option>
              ))}
            </select>
            <select
              value={packageTier}
              onChange={(e) =>
                setPackageTier(
                  e.target.value as "Basic" | "Premium" | "VIP Custom"
                )
              }
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            >
              <option value="Basic">Basic (6 mo)</option>
              <option value="Premium">Premium (12 mo)</option>
              <option value="VIP Custom">VIP Custom (12 mo)</option>
            </select>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Venue Name"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Venue Address"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-charcoal">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-charcoal"
              />
              <span>Publish immediately</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2 text-xs font-semibold text-ivory disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />}
              <span>Create Invitation</span>
            </button>
          </div>
        </form>
      )}

      {invitations.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted">
          No live invitations created yet. Click &ldquo;New Live Invitation&rdquo;
          to launch a couple&apos;s <code className="font-mono">/i/[slug]</code>{" "}
          page.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {invitations.map((inv) => {
            const counts = rsvpCountsByInvitation.get(inv.id) ?? {
              responses: 0,
              headcount: 0,
            };
            const guestLabel = guestLabelByInvite[inv.id] ?? "";
            const baseOrigin =
              typeof window !== "undefined" ? window.location.origin : "";
            const inviteUrl = `${baseOrigin}/i/${inv.slug}${
              guestLabel.trim() && inv.package_tier !== "Basic"
                ? `?to=${encodeURIComponent(guestLabel.trim())}`
                : ""
            }`;

            return (
              <div
                key={inv.id}
                className="rounded-2xl border border-gold/25 bg-cream/70 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-charcoal">
                      {inv.groom_en} &amp; {inv.bride_en}
                    </h3>
                    <p className="font-mono text-[11px] text-gold-dark">
                      /i/{inv.slug} • {inv.event_date}
                    </p>
                  </div>
                  <span className="rounded-full border border-gold/30 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold">
                    {inv.package_tier}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-gold-dark" />
                    {counts.responses} RSVPs ({counts.headcount} guests)
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      inv.is_published
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {inv.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                {inv.package_tier !== "Basic" && (
                  <div className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                    <input
                      type="text"
                      placeholder="Guest name for ?to= link (e.g. Mr. Dara)"
                      value={guestLabel}
                      onChange={(e) =>
                        setGuestLabelByInvite((prev) => ({
                          ...prev,
                          [inv.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-[11px]"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={`/i/${inv.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-charcoal px-3 py-1.5 text-[11px] font-semibold text-ivory"
                  >
                    <ExternalLink className="h-3 w-3 text-gold" />
                    <span>Open</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopy(inviteUrl, inv.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal"
                  >
                    {copiedId === inv.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-gold-dark" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTogglePublished(inv)}
                    className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal"
                  >
                    {inv.is_published ? (
                      <>
                        <EyeOff className="h-3 w-3" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-3 w-3 text-emerald-700" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteInvitation(inv)}
                    aria-label={`Delete /i/${inv.slug}`}
                    className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
