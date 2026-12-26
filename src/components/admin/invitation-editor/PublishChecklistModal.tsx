"use client";

import { useState } from "react";
import { X, CheckCircle2, ExternalLink, Loader2, Globe } from "lucide-react";
import { formatGalleryLimitLabel } from "@/lib/invitations/limits";
import { getTierPolicy } from "@/lib/pricing/tiers";
import type { InvitationFormState } from "./editor-helpers";

interface PublishChecklistModalProps {
  open: boolean;
  form: InvitationFormState;
  publishing: boolean;
  onClose: () => void;
  onConfirmPublish: () => void;
}

export function PublishChecklistModal({
  open,
  form,
  publishing,
  onClose,
  onConfirmPublish,
}: PublishChecklistModalProps) {
  const policy = getTierPolicy(form.package_tier);
  const needsKhqrCheck =
    policy.includesKhqr && Boolean(form.khqr_usd_url || form.khqr_khr_url);

  const [checks, setChecks] = useState({
    names: false,
    date: false,
    map: false,
    gallery: false,
    khqr: !needsKhqrCheck,
    rsvpDeadline: false,
  });

  if (!open) return null;

  const allChecked =
    checks.names &&
    checks.date &&
    checks.map &&
    checks.gallery &&
    (needsKhqrCheck ? checks.khqr : true) &&
    checks.rsvpDeadline;

  const toggle = (key: keyof typeof checks) =>
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pre-Publish Checklist"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-gold/35 bg-ivory p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-emerald">
              Ready to Publish?
            </h3>
            <p className="text-xs text-muted mt-0.5">
              Verify these items before making{" "}
              <code className="font-mono">/i/{form.slug}</code> live for guests.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checklist"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/25 text-muted hover:text-charcoal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-cream/70 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.names}
              onChange={() => toggle("names")}
              className="mt-0.5 h-4 w-4 accent-emerald"
            />
            <span>
              <strong>Couple &amp; parents names spelled accurately</strong>
              <span className="block text-[11px] text-muted font-khmer">
                {form.groom_en} &amp; {form.bride_en}
                {form.groom_kh || form.bride_kh
                  ? ` (${form.groom_kh} & ${form.bride_kh})`
                  : ""}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-cream/70 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.date}
              onChange={() => toggle("date")}
              className="mt-0.5 h-4 w-4 accent-emerald"
            />
            <span>
              <strong>Wedding date &amp; Khmer lunar date verified</strong>
              <span className="block text-[11px] text-muted font-khmer">
                {form.event_date}
                {form.khmer_lunar_date ? ` • ${form.khmer_lunar_date}` : " (no lunar date set)"}
              </span>
            </span>
          </label>

          <div className="flex items-start justify-between gap-2 rounded-xl border border-gold/25 bg-cream/70 p-3">
            <label className="flex items-start gap-2.5 cursor-pointer flex-1">
              <input
                type="checkbox"
                checked={checks.map}
                onChange={() => toggle("map")}
                className="mt-0.5 h-4 w-4 accent-emerald"
              />
              <span>
                <strong>Venue map link opens the right pin</strong>
                <span className="block text-[11px] text-muted">
                  {form.venue_name || "No venue name"}
                </span>
              </span>
            </label>
            {form.map_direct_url && (
              <a
                href={form.map_direct_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald hover:underline shrink-0"
              >
                <span>Open</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-cream/70 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.gallery}
              onChange={() => toggle("gallery")}
              className="mt-0.5 h-4 w-4 accent-emerald"
            />
            <span>
              <strong>Gallery count reviewed</strong>
              <span className="block text-[11px] text-muted">
                {form.gallery_urls.length} / {formatGalleryLimitLabel(form.package_tier)} photos ({form.package_tier})
              </span>
            </span>
          </label>

          {needsKhqrCheck && (
            <label className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={checks.khqr}
                onChange={() => toggle("khqr")}
                className="mt-0.5 h-4 w-4 accent-emerald"
              />
              <span>
                <strong>Both KHQR images scan-tested with banking app</strong>
                <span className="block text-[11px] text-amber-900">
                  USD: {form.khqr_usd_url ? "Uploaded" : "None"} • KHR:{" "}
                  {form.khqr_khr_url ? "Uploaded" : "None"}
                </span>
              </span>
            </label>
          )}

          <label className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-cream/70 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={checks.rsvpDeadline}
              onChange={() => toggle("rsvpDeadline")}
              className="mt-0.5 h-4 w-4 accent-emerald"
            />
            <span>
              <strong>RSVP deadline reviewed</strong>
              <span className="block text-[11px] text-muted font-khmer">
                {form.rsvp_deadline || "Not set (optional)"}
              </span>
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-gold/30 px-4 py-2 text-xs font-semibold text-charcoal hover:border-gold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!allChecked || publishing}
            onClick={onConfirmPublish}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-45"
          >
            {publishing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-light" />
            ) : allChecked ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-gold-light" />
            ) : (
              <Globe className="h-3.5 w-3.5 text-gold-light" />
            )}
            <span>Publish Live Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
