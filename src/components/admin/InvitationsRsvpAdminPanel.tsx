"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  ExternalLink,
  Copy,
  Check,
  Download,
  Trash2,
  Users,
  Link2,
  Globe,
  EyeOff,
  Pencil,
  Search,
  CopyPlus,
  Clock,
  AlertTriangle,
  Loader2,
  Eye,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { InvitationRow, RsvpRow } from "@/lib/supabase/types";
import { getExpiryStatus } from "@/lib/invitations/limits";
import {
  duplicateInvitationAsDraftAction,
  setInvitationPublishedAction,
  deleteInvitationAction,
} from "@/app/actions/invitations";
import { csvCell } from "./invitation-editor/editor-helpers";

interface InvitationsRsvpAdminPanelProps {
  mode: "invitations" | "rsvps";
  invitations: InvitationRow[];
  rsvps: RsvpRow[];
  onInvitationsChange: (next: InvitationRow[]) => void;
  onRsvpsChange: (next: RsvpRow[]) => void;
}

type StatusFilter = "all" | "published" | "draft" | "expiring" | "expired";
type PackageFilter = "all" | "Basic" | "Premium" | "VIP Custom";

export function InvitationsRsvpAdminPanel({
  mode,
  invitations,
  rsvps,
  onInvitationsChange,
  onRsvpsChange,
}: InvitationsRsvpAdminPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [guestLabelByInvite, setGuestLabelByInvite] = useState<
    Record<string, string>
  >({});
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // List search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [packageFilter, setPackageFilter] = useState<PackageFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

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

  const filteredInvitations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invitations.filter((inv) => {
      if (packageFilter !== "all" && inv.package_tier !== packageFilter) {
        return false;
      }
      const exp = getExpiryStatus(inv.expires_at);
      if (statusFilter === "published" && !inv.is_published) return false;
      if (statusFilter === "draft" && inv.is_published) return false;
      if (statusFilter === "expiring" && exp.state !== "expiring_soon") {
        return false;
      }
      if (statusFilter === "expired" && exp.state !== "expired") return false;

      if (!q) return true;
      return (
        inv.groom_en.toLowerCase().includes(q) ||
        inv.bride_en.toLowerCase().includes(q) ||
        inv.groom_kh.toLowerCase().includes(q) ||
        inv.bride_kh.toLowerCase().includes(q) ||
        inv.slug.toLowerCase().includes(q)
      );
    });
  }, [invitations, searchQuery, packageFilter, statusFilter]);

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

  const handleTogglePublished = async (inv: InvitationRow) => {
    setActionError(null);
    setBusyId(inv.id);
    const res = await setInvitationPublishedAction(inv.id, !inv.is_published);
    setBusyId(null);
    if (!res.ok || !res.data) {
      setActionError(res.error || "Failed to update publish status.");
      return;
    }
    onInvitationsChange(
      invitations.map((row) => (row.id === inv.id ? res.data! : row))
    );
  };

  const handleDuplicate = async (inv: InvitationRow) => {
    setActionError(null);
    setDuplicatingId(inv.id);
    const res = await duplicateInvitationAsDraftAction(inv.id);
    setDuplicatingId(null);
    if (!res.ok || !res.data) {
      setActionError(res.error || "Failed to duplicate invitation.");
      return;
    }
    onInvitationsChange([res.data, ...invitations]);
  };

  const handleDeleteInvitation = async (inv: InvitationRow) => {
    if (
      !window.confirm(
        `Delete invitation "/i/${inv.slug}" and all its RSVPs? This cannot be undone.`
      )
    ) {
      return;
    }
    setActionError(null);
    setBusyId(inv.id);
    const res = await deleteInvitationAction(inv.id);
    setBusyId(null);
    if (!res.ok) {
      setActionError(res.error || "Failed to delete invitation.");
      return;
    }
    onInvitationsChange(invitations.filter((row) => row.id !== inv.id));
    onRsvpsChange(rsvps.filter((r) => r.invitation_id !== inv.id));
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
    <section className="rounded-[28px] border border-gold/25 bg-ivory p-5 sm:p-7 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-charcoal">
            Live Couple Invitations
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Create, edit, preview, and publish real{" "}
            <code className="font-mono">/i/[slug]</code> invitations directly
            from the full tabbed editor.
          </p>
        </div>
        <Link
          href="/admin/invitations/new"
          className="inline-flex items-center gap-2 rounded-full bg-emerald px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-emerald-soft shadow-xs"
        >
          <Plus className="h-4 w-4 text-gold-light" />
          <span>New Live Invitation</span>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[210px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search couple name or slug..."
            className="w-full rounded-full border border-gold/30 bg-cream pl-9 pr-4 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
          />
        </div>

        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value as PackageFilter)}
          className="rounded-full border border-gold/30 bg-cream px-3.5 py-2 text-xs font-medium text-charcoal focus:border-gold focus:outline-none"
        >
          <option value="all">All Packages</option>
          <option value="Basic">Basic ($29)</option>
          <option value="Premium">Premium ($59)</option>
          <option value="VIP Custom">VIP Custom ($119)</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-full border border-gold/30 bg-cream px-3.5 py-2 text-xs font-medium text-charcoal focus:border-gold focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="expiring">Expiring ≤ 30 days</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {actionError && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
          {actionError}
        </div>
      )}

      {filteredInvitations.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted">
          {invitations.length === 0 ? (
            <>
              No live invitations created yet. Click &ldquo;New Live Invitation&rdquo;
              to open the tabbed editor.
            </>
          ) : (
            <>No invitations match your current search/filters.</>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInvitations.map((inv) => {
            const counts = rsvpCountsByInvitation.get(inv.id) ?? {
              responses: 0,
              headcount: 0,
            };
            const expiry = getExpiryStatus(inv.expires_at);
            const guestLabel = guestLabelByInvite[inv.id] ?? "";
            const baseOrigin =
              typeof window !== "undefined" ? window.location.origin : "";
            const baseUrl = `${baseOrigin}/i/${inv.slug}`;
            const toUrl =
              guestLabel.trim() && inv.package_tier !== "Basic"
                ? `${baseUrl}?to=${encodeURIComponent(guestLabel.trim())}`
                : baseUrl;

            return (
              <div
                key={inv.id}
                className="rounded-2xl border border-gold/25 bg-cream/70 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/invitations/${inv.id}`}
                      className="font-serif text-lg font-semibold text-charcoal hover:text-emerald transition-colors truncate block"
                    >
                      {inv.groom_en} &amp; {inv.bride_en}
                    </Link>
                    {(inv.groom_kh || inv.bride_kh) && (
                      <p className="font-khmer text-xs text-muted truncate">
                        {inv.groom_kh} &amp; {inv.bride_kh}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-gold-dark mt-0.5">
                      /i/{inv.slug} • {inv.event_date}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-gold/30 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold">
                    {inv.package_tier}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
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

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                      expiry.state === "expired"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : expiry.state === "expiring_soon"
                        ? "bg-amber-100 text-amber-900 border-amber-300"
                        : "bg-ivory text-muted border-gold/25"
                    }`}
                  >
                    {expiry.state === "expiring_soon" ||
                    expiry.state === "expired" ? (
                      <AlertTriangle className="h-2.5 w-2.5" />
                    ) : (
                      <Clock className="h-2.5 w-2.5" />
                    )}
                    <span>{expiry.label}</span>
                  </span>
                </div>

                {inv.package_tier !== "Basic" && (
                  <div className="flex items-center gap-2">
                    <Link2 className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                    <input
                      type="text"
                      placeholder="Guest name for ?to= link..."
                      value={guestLabel}
                      onChange={(e) =>
                        setGuestLabelByInvite((prev) => ({
                          ...prev,
                          [inv.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-[11px] font-khmer"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopy(toUrl, `to-${inv.id}`)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gold/30 bg-ivory px-2.5 py-1.5 text-[10px] font-semibold text-charcoal hover:border-gold shrink-0"
                    >
                      {copiedId === `to-${inv.id}` ? (
                        <Check className="h-3 w-3 text-emerald-700" />
                      ) : (
                        <Copy className="h-3 w-3 text-gold-dark" />
                      )}
                      <span>{guestLabel.trim() ? "Copy ?to=" : "Copy"}</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Link
                    href={`/admin/invitations/${inv.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-semibold text-ivory hover:bg-emerald-soft"
                  >
                    <Pencil className="h-3 w-3 text-gold-light" />
                    <span>Edit</span>
                  </Link>

                  {inv.is_published ? (
                    <a
                      href={`/i/${inv.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold"
                    >
                      <ExternalLink className="h-3 w-3 text-gold-dark" />
                      <span>Preview</span>
                    </a>
                  ) : (
                    <Link
                      href={`/admin/invitations/${inv.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold"
                    >
                      <Eye className="h-3 w-3 text-gold-dark" />
                      <span>Preview</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopy(baseUrl, inv.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold"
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
                    disabled={duplicatingId === inv.id}
                    onClick={() => void handleDuplicate(inv)}
                    title="Duplicate as draft"
                    className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold disabled:opacity-50"
                  >
                    {duplicatingId === inv.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <CopyPlus className="h-3 w-3 text-gold-dark" />
                    )}
                    <span>Duplicate</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => void handleTogglePublished(inv)}
                    className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold disabled:opacity-50"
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
                    disabled={busyId === inv.id}
                    onClick={() => void handleDeleteInvitation(inv)}
                    aria-label={`Delete /i/${inv.slug}`}
                    className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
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
