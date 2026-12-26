"use client";

import { useRef, useState } from "react";
import {
  Download,
  Copy,
  Check,
  Trash2,
  Lock,
  Upload,
  Send,
  Users,
  AlertCircle,
  Loader2,
  Plus,
} from "lucide-react";
import type { InvitationGuestRow, RsvpRow } from "@/lib/supabase/types";
import { getTierPolicy } from "@/lib/pricing/tiers";
import {
  buildPersonalizedInviteUrl,
  buildTelegramGuestShareText,
  parseGuestListText,
} from "@/lib/invitations/guests";
import {
  addInvitationGuestsAction,
  deleteInvitationGuestAction,
} from "@/app/actions/invitations";
import { csvCell, type InvitationFormState } from "./editor-helpers";

interface GuestsRsvpTabProps {
  invitationId?: string;
  form: InvitationFormState;
  rsvps: RsvpRow[];
  initialGuests: InvitationGuestRow[];
  guestTableMissing?: boolean;
  onGuestsChange: (next: InvitationGuestRow[]) => void;
}

export function GuestsRsvpTab({
  invitationId,
  form,
  rsvps,
  initialGuests,
  guestTableMissing = false,
  onGuestsChange,
}: GuestsRsvpTabProps) {
  const policy = getTierPolicy(form.package_tier);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pasteText, setPasteText] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const attending = rsvps.filter((r) => r.status === "attending");
  const declined = rsvps.filter((r) => r.status === "declined");
  const totalGuestsHeadcount = attending.reduce((s, r) => s + r.guest_count, 0);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const coupleEn = `${form.groom_en || "Groom"} & ${form.bride_en || "Bride"}`;
  const coupleKh =
    form.groom_kh || form.bride_kh
      ? `${form.groom_kh} & ${form.bride_kh}`.trim()
      : "";

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore non-HTTPS clipboard failure
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleExportRsvpsCsv = () => {
    const header = [
      "Invitation Slug",
      "Guest Name",
      "Status",
      "Guest Count",
      "Personalized ?to=",
      "Wish Message",
      "Submitted At",
    ].join(",");

    const lines = rsvps.map((r) =>
      [
        csvCell(form.slug),
        csvCell(r.guest_name),
        csvCell(r.status),
        csvCell(r.guest_count),
        csvCell(r.invited_guest_label ?? ""),
        csvCell(r.wish_message ?? ""),
        csvCell(r.created_at),
      ].join(",")
    );

    const csv = [header, ...lines].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rsvps-${form.slug || "invitation"}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportGuests = async (rawText: string) => {
    setImportError(null);
    setImportMessage(null);
    const parsedNames = parseGuestListText(rawText);
    if (parsedNames.length === 0) {
      setImportError("No guest names found. Paste one name per line or upload a CSV.");
      return;
    }

    if (!invitationId) {
      // Draft not saved yet: keep in local state so links still work immediately
      const tempRows: InvitationGuestRow[] = parsedNames.map((guest_name, idx) => ({
        id: `local-${Date.now()}-${idx}`,
        invitation_id: "unsaved",
        guest_name,
        created_at: new Date().toISOString(),
      }));
      onGuestsChange([...initialGuests, ...tempRows]);
      setPasteText("");
      setImportMessage(
        `Generated ${parsedNames.length} guest links. Save the invitation first to persist them to the database.`
      );
      return;
    }

    setImporting(true);
    const res = await addInvitationGuestsAction(invitationId, parsedNames);
    setImporting(false);

    if (res.ok && res.data) {
      onGuestsChange([...initialGuests, ...res.data]);
      setPasteText("");
      setImportMessage(`Imported ${res.data.length} guest${res.data.length === 1 ? "" : "s"} securely.`);
      return;
    }

    // Graceful fallback when migration hasn't run yet: still show working ?to= links!
    if (res.migrationMissing) {
      const localRows: InvitationGuestRow[] = parsedNames.map((guest_name, idx) => ({
        id: `local-${Date.now()}-${idx}`,
        invitation_id: invitationId,
        guest_name,
        created_at: new Date().toISOString(),
      }));
      onGuestsChange([...initialGuests, ...localRows]);
      setPasteText("");
      setImportError(res.error || "Guest list table not migrated yet.");
      return;
    }

    setImportError(res.error || "Failed to import guest list.");
  };

  const handleFileUpload = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["csv", "txt", "tsv"].includes(ext)) {
      setImportError(
        "Please upload a .csv, .tsv, or .txt file (or copy-paste directly from Excel/Sheets)."
      );
      return;
    }
    const text = await file.text();
    setPasteText(text);
    void handleImportGuests(text);
  };

  const handleDeleteGuest = async (guest: InvitationGuestRow) => {
    if (guest.id.startsWith("local-")) {
      onGuestsChange(initialGuests.filter((g) => g.id !== guest.id));
      return;
    }
    const res = await deleteInvitationGuestAction(guest.id);
    if (res.ok) {
      onGuestsChange(initialGuests.filter((g) => g.id !== guest.id));
    }
  };

  const allLinksText = initialGuests
    .map(
      (g) =>
        `${g.guest_name}: ${buildPersonalizedInviteUrl(
          origin,
          form.slug || "preview",
          g.guest_name
        )}`
    )
    .join("\n");

  return (
    <div className="space-y-6">
      {/* RSVP Summary */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal">
              RSVP Summary
            </h3>
            <p className="text-[11px] text-muted">
              Private responses for this invitation (never shown publicly).
            </p>
          </div>
          <button
            type="button"
            disabled={rsvps.length === 0}
            onClick={handleExportRsvpsCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light hover:bg-charcoal-soft disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5 text-gold" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-gold/20 bg-ivory p-3">
            <p className="text-[10px] font-semibold uppercase text-muted">Responses</p>
            <p className="font-serif text-2xl font-semibold text-charcoal">{rsvps.length}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-emerald-800">Attending</p>
            <p className="font-serif text-2xl font-semibold text-emerald-900">{attending.length}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <p className="text-[10px] font-semibold uppercase text-stone-600">Declined</p>
            <p className="font-serif text-2xl font-semibold text-stone-800">{declined.length}</p>
          </div>
          <div className="rounded-xl border border-gold/30 bg-ivory p-3">
            <p className="text-[10px] font-semibold uppercase text-gold-dark">Total Guests</p>
            <p className="font-serif text-2xl font-semibold text-charcoal">{totalGuestsHeadcount}</p>
          </div>
        </div>

        {rsvps.length === 0 ? (
          <p className="text-xs text-muted py-3 text-center">
            No RSVP responses yet for this invitation.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-60 overflow-y-auto rounded-xl border border-gold/20 bg-ivory">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-cream border-b border-gold/20 text-[10px] uppercase text-muted">
                <tr>
                  <th className="py-2 px-3">Guest</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Count</th>
                  <th className="py-2 px-3">Wish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10">
                {rsvps.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 px-3 font-medium text-charcoal">{r.guest_name}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          r.status === "attending"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 tabular-nums">{r.guest_count}</td>
                    <td className="py-2 px-3 text-muted font-khmer max-w-[200px] truncate">
                      {r.wish_message || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* BULK ?to= GUEST LINKS (Premium / VIP Only) */}
      {!policy.includesPersonalizedGuestUrl ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-center space-y-2">
          <Lock className="mx-auto h-6 w-6 text-amber-800" />
          <h3 className="font-serif text-lg font-semibold text-amber-950">
            Personalized ?to= Guest Links (Premium &amp; VIP Only)
          </h3>
          <p className="text-xs text-amber-900 max-w-md mx-auto">
            Upgrade to <strong>Premium ($59)</strong> or{" "}
            <strong>VIP Custom ($119)</strong> to import guest lists and generate
            personalized cover links in bulk.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg font-semibold text-charcoal inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-gold-dark" />
                <span>Personalized ?to= Guest Link Generator</span>
              </h3>
              <p className="text-[11px] text-muted">
                Admin-only list — never exposed publicly. Paste from Excel/Sheets or upload CSV/TXT (one name per line).
              </p>
            </div>
            {initialGuests.length > 0 && (
              <button
                type="button"
                onClick={() => void handleCopy(allLinksText, "copy-all")}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft"
              >
                {copiedKey === "copy-all" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-gold-light" />
                    <span>Copied All!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-gold-light" />
                    <span>Copy All ({initialGuests.length})</span>
                  </>
                )}
              </button>
            )}
          </div>

          {guestTableMissing && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-900">
              Note: Run migration{" "}
              <code>20261226_admin_invitation_editor.sql</code> to save guest
              lists across refreshes. Links generated below work immediately.
            </div>
          )}

          <div className="space-y-2.5">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"លោក សុខា និងភរិយា\nMs. Sreynich\nMr. Dara"}
              className="w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2.5 text-xs font-khmer focus:border-gold focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={importing}
                onClick={() => void handleImportGuests(pasteText)}
                className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-gold-light hover:bg-charcoal-soft disabled:opacity-60"
              >
                {importing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5 text-gold" />
                )}
                <span>Import &amp; Generate Links</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileUpload(file);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-4 py-2 text-xs font-semibold text-charcoal hover:border-gold"
              >
                <Upload className="h-3.5 w-3.5 text-gold-dark" />
                <span>Upload CSV / TXT</span>
              </button>
            </div>

            {importMessage && (
              <p className="text-xs text-emerald-700 font-medium">{importMessage}</p>
            )}
            {importError && (
              <p className="flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{importError}</span>
              </p>
            )}
          </div>

          {initialGuests.length > 0 && (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {initialGuests.map((guest) => {
                const inviteUrl = buildPersonalizedInviteUrl(
                  origin,
                  form.slug || "preview",
                  guest.guest_name
                );
                const tgText = buildTelegramGuestShareText({
                  guestName: guest.guest_name,
                  coupleEn,
                  coupleKh,
                  eventDate: form.event_date,
                  inviteUrl,
                });
                return (
                  <div
                    key={guest.id}
                    className="rounded-xl border border-gold/25 bg-ivory p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold font-khmer text-charcoal truncate">
                        {guest.guest_name}
                      </p>
                      <p className="text-[10px] font-mono text-muted truncate">
                        {inviteUrl}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopy(inviteUrl, `link-${guest.id}`)}
                        className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-cream px-2.5 py-1 text-[11px] font-semibold text-charcoal hover:border-gold"
                      >
                        {copiedKey === `link-${guest.id}` ? (
                          <Check className="h-3 w-3 text-emerald-700" />
                        ) : (
                          <Copy className="h-3 w-3 text-gold-dark" />
                        )}
                        <span>{copiedKey === `link-${guest.id}` ? "Copied" : "Link"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopy(tgText, `tg-${guest.id}`)}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700"
                      >
                        {copiedKey === `tg-${guest.id}` ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Send className="h-3 w-3" />
                        )}
                        <span>{copiedKey === `tg-${guest.id}` ? "Copied" : "Telegram"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteGuest(guest)}
                        aria-label={`Remove ${guest.guest_name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
