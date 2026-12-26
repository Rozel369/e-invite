"use client";

import { useState, useRef } from "react";
import {
  MapPin,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { PREVIEW_SLUGS, PREVIEW_TEMPLATES } from "@/data/preview-templates";
import { suggestKhmerLunarDate } from "@/lib/invitations/khmer-lunar";
import { parseGoogleMapsInput } from "@/lib/invitations/maps";
import { slugifyInvitationSlug, computeExpiresAt, formatGalleryLimitLabel } from "@/lib/invitations/limits";
import {
  checkInvitationSlugAction,
  resolveGoogleMapsLinkAction,
} from "@/app/actions/invitations";
import type { TierName } from "@/lib/pricing/tiers";
import {
  uploadAdminMediaWithProgress,
  type InvitationFormState,
} from "./editor-helpers";
import { compressGalleryImage } from "@/lib/invitations/image-compress";

interface CoupleInfoTabProps {
  form: InvitationFormState;
  invitationId?: string;
  onChange: (patch: Partial<InvitationFormState>) => void;
  slugTouched: boolean;
  onSlugTouched: () => void;
  orderNotesSummary?: string | null;
}

export function CoupleInfoTab({
  form,
  invitationId,
  onChange,
  slugTouched,
  onSlugTouched,
  orderNotesSummary,
}: CoupleInfoTabProps) {
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [mapPasteInput, setMapPasteInput] = useState("");
  const [mapStatus, setMapStatus] = useState<{
    kind: "idle" | "loading" | "ok" | "error";
    message?: string;
  }>({ kind: "idle" });
  const [showRawMapUrls, setShowRawMapUrls] = useState(false);
  const [storyUploadingIdx, setStoryUploadingIdx] = useState<number | null>(null);
  const [storyUploadError, setStoryUploadError] = useState<string | null>(null);
  const storyFileInputRef = useRef<HTMLInputElement>(null);
  const pendingStoryIdxRef = useRef<number | null>(null);

  const checkSlug = async (value: string) => {
    const clean = slugifyInvitationSlug(value);
    if (!clean || clean.length < 2) {
      setSlugStatus("invalid");
      return;
    }
    setSlugStatus("checking");
    const res = await checkInvitationSlugAction(clean, invitationId);
    if (!res.ok || !res.data) {
      setSlugStatus("idle");
      return;
    }
    setSlugStatus(res.data.available ? "available" : "taken");
  };

  const handleParseMapLink = async (rawOverride?: string) => {
    const raw = (rawOverride ?? mapPasteInput).trim();
    if (!raw) return;

    const syncResult = parseGoogleMapsInput(raw);
    if (syncResult.ok && syncResult.directUrl && syncResult.embedUrl) {
      onChange({
        map_direct_url: syncResult.directUrl,
        map_embed_url: syncResult.embedUrl,
      });
      setMapStatus({
        kind: "ok",
        message: `Parsed: ${syncResult.label || syncResult.query}`,
      });
      return;
    }

    if (syncResult.isShortLink) {
      setMapStatus({ kind: "loading", message: "Resolving short Google Maps link..." });
      const res = await resolveGoogleMapsLinkAction(raw);
      if (res.ok && res.data) {
        onChange({
          map_direct_url: res.data.directUrl,
          map_embed_url: res.data.embedUrl,
        });
        setMapStatus({
          kind: "ok",
          message: `Resolved: ${res.data.label}`,
        });
      } else {
        setMapStatus({
          kind: "error",
          message: res.error || "Could not resolve short link.",
        });
      }
      return;
    }

    setMapStatus({
      kind: "error",
      message: syncResult.error || "Invalid Google Maps link.",
    });
  };

  const handleSuggestLunar = () => {
    const suggestion = suggestKhmerLunarDate(form.event_date);
    if (suggestion) {
      onChange({ khmer_lunar_date: suggestion });
    }
  };

  const handleStoryPhotoUpload = async (idx: number, file: File) => {
    setStoryUploadError(null);
    setStoryUploadingIdx(idx);
    const compressed = await compressGalleryImage(file, 1400, 0.82);
    const res = await uploadAdminMediaWithProgress({
      file: compressed,
      kind: "story",
      packageTier: form.package_tier,
    });
    setStoryUploadingIdx(null);
    if (!res.ok || !res.publicUrl) {
      setStoryUploadError(res.error || "Failed to upload story photo.");
      return;
    }
    const next = form.story_json.map((item, i) =>
      i === idx ? { ...item, photoUrl: res.publicUrl } : item
    );
    onChange({ story_json: next });
  };

  const inputCls =
    "w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/55 focus:border-gold focus:outline-none";
  const labelCls =
    "block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1";

  return (
    <div className="space-y-6">
      {orderNotesSummary && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs text-sky-950">
          <p className="font-semibold">Pre-filled from Customer Order</p>
          <p className="mt-0.5 whitespace-pre-wrap text-sky-900/90">
            {orderNotesSummary}
          </p>
        </div>
      )}

      {/* Template, Tier & URL Slug */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">
          Template, Package &amp; Link
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="inv-template" className={labelCls}>
              Invitation Template
            </label>
            <select
              id="inv-template"
              value={form.template_slug}
              onChange={(e) => onChange({ template_slug: e.target.value })}
              className={inputCls}
            >
              {PREVIEW_SLUGS.map((s) => (
                <option key={s} value={s}>
                  {PREVIEW_TEMPLATES[s].name} ({PREVIEW_TEMPLATES[s].tier})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inv-tier" className={labelCls}>
              Package Tier
            </label>
            <select
              id="inv-tier"
              value={form.package_tier}
              onChange={(e) => {
                const nextTier = e.target.value as TierName;
                onChange({
                  package_tier: nextTier,
                  expires_at: computeExpiresAt(form.event_date, nextTier),
                });
              }}
              className={inputCls}
            >
              <option value="Basic">Basic — $29 (6 mo, ≤8 photos)</option>
              <option value="Premium">Premium — $59 (12 mo, ≤25 photos, Music+KHQR+?to=)</option>
              <option value="VIP Custom">VIP Custom — $119 (12 mo, Unlimited)</option>
            </select>
            <p className="mt-1 text-[11px] text-muted">
              Gallery limit: <strong>{formatGalleryLimitLabel(form.package_tier)}</strong>{" "}
              • Hosting: <strong>{form.package_tier === "Basic" ? "6 months" : "12 months"}</strong> after wedding
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="inv-slug" className={labelCls}>
            Public URL Slug (/i/...)
          </label>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                /i/
              </span>
              <input
                id="inv-slug"
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  onSlugTouched();
                  setSlugStatus("idle");
                  onChange({ slug: slugifyInvitationSlug(e.target.value) });
                }}
                onBlur={() => void checkSlug(form.slug)}
                placeholder="groom-bride"
                className={`${inputCls} pl-9 font-mono text-xs`}
              />
            </div>
            <button
              type="button"
              onClick={() => void checkSlug(form.slug)}
              className="rounded-full border border-gold/35 bg-ivory px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-gold shrink-0"
            >
              Check
            </button>
          </div>
          {slugStatus === "checking" && (
            <p className="mt-1 text-[11px] text-muted inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Checking availability...
            </p>
          )}
          {slugStatus === "available" && (
            <p className="mt-1 text-[11px] text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Slug &ldquo;/i/{form.slug}&rdquo; is available!
            </p>
          )}
          {slugStatus === "taken" && (
            <p className="mt-1 text-[11px] text-red-600 inline-flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" /> That slug is already used. Please choose another.
            </p>
          )}
          {slugStatus === "invalid" && (
            <p className="mt-1 text-[11px] text-amber-700">
              Use at least 2 lowercase letters, numbers, or hyphens.
            </p>
          )}
        </div>
      </div>

      {/* Couple Names & Parents */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">
          Couple &amp; Parents
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="groom-en" className={labelCls}>
              Groom Name (EN) *
            </label>
            <input
              id="groom-en"
              type="text"
              required
              value={form.groom_en}
              onChange={(e) => {
                const v = e.target.value;
                onChange({
                  groom_en: v,
                  ...(!slugTouched
                    ? { slug: slugifyInvitationSlug(`${v}-${form.bride_en}`) }
                    : {}),
                });
              }}
              placeholder="e.g. Dara"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="bride-en" className={labelCls}>
              Bride Name (EN) *
            </label>
            <input
              id="bride-en"
              type="text"
              required
              value={form.bride_en}
              onChange={(e) => {
                const v = e.target.value;
                onChange({
                  bride_en: v,
                  ...(!slugTouched
                    ? { slug: slugifyInvitationSlug(`${form.groom_en}-${v}`) }
                    : {}),
                });
              }}
              placeholder="e.g. Bopha"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="groom-kh" className={labelCls}>
              ឈ្មោះកូនកំលោះ (KH)
            </label>
            <input
              id="groom-kh"
              type="text"
              value={form.groom_kh}
              onChange={(e) => onChange({ groom_kh: e.target.value })}
              placeholder="ឈ្មោះជាភាសាខ្មែរ"
              className={`${inputCls} font-khmer`}
            />
          </div>
          <div>
            <label htmlFor="bride-kh" className={labelCls}>
              ឈ្មោះកូនក្រមុំ (KH)
            </label>
            <input
              id="bride-kh"
              type="text"
              value={form.bride_kh}
              onChange={(e) => onChange({ bride_kh: e.target.value })}
              placeholder="ឈ្មោះជាភាសាខ្មែរ"
              className={`${inputCls} font-khmer`}
            />
          </div>
          <div>
            <label htmlFor="parents-groom" className={labelCls}>
              Groom&apos;s Parents (parents_groom)
            </label>
            <input
              id="parents-groom"
              type="text"
              value={form.parents_groom}
              onChange={(e) => onChange({ parents_groom: e.target.value })}
              placeholder="លោក ... និង លោកស្រី ..."
              className={`${inputCls} font-khmer`}
            />
          </div>
          <div>
            <label htmlFor="parents-bride" className={labelCls}>
              Bride&apos;s Parents (parents_bride)
            </label>
            <input
              id="parents-bride"
              type="text"
              value={form.parents_bride}
              onChange={(e) => onChange({ parents_bride: e.target.value })}
              placeholder="លោក ... និង លោកស្រី ..."
              className={`${inputCls} font-khmer`}
            />
          </div>
        </div>
      </div>

      {/* Date & Venue + Single Google Maps Paste */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">
          Date, Lunar Date &amp; Venue Map
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="event-date" className={labelCls}>
              Wedding Date *
            </label>
            <input
              id="event-date"
              type="date"
              required
              value={form.event_date}
              onChange={(e) => {
                const nextDate = e.target.value;
                onChange({
                  event_date: nextDate,
                  expires_at: computeExpiresAt(nextDate, form.package_tier),
                });
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="rsvp-deadline" className={labelCls}>
              RSVP Deadline
            </label>
            <input
              id="rsvp-deadline"
              type="text"
              value={form.rsvp_deadline}
              onChange={(e) => onChange({ rsvp_deadline: e.target.value })}
              placeholder="e.g. 01 Feb 2027 / ថ្ងៃទី ០១ កុម្ភៈ ២០២៧"
              className={`${inputCls} font-khmer`}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="lunar-date" className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Khmer Lunar Date (ចន្ទគតិ)
            </label>
            <button
              type="button"
              onClick={handleSuggestLunar}
              className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark hover:border-gold"
            >
              <Sparkles className="h-3 w-3" />
              <span>Auto-suggest</span>
            </button>
          </div>
          <input
            id="lunar-date"
            type="text"
            value={form.khmer_lunar_date}
            onChange={(e) => onChange({ khmer_lunar_date: e.target.value })}
            placeholder="ថ្ងៃ... កើត/រោច ខែ... ឆ្នាំ... ព.ស. ..."
            className={`${inputCls} font-khmer`}
          />
          <p className="mt-1 text-[11px] text-muted">
            Suggested via Chhankitek calendar (`@thyrith/momentkh`) — always verify and edit if needed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="venue-name" className={labelCls}>
              Venue Name *
            </label>
            <input
              id="venue-name"
              type="text"
              required
              value={form.venue_name}
              onChange={(e) => onChange({ venue_name: e.target.value })}
              placeholder="e.g. Chroy Changvar Grand Hall"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="venue-address" className={labelCls}>
              Venue Address *
            </label>
            <input
              id="venue-address"
              type="text"
              required
              value={form.venue_address}
              onChange={(e) => onChange({ venue_address: e.target.value })}
              placeholder="Phnom Penh, Cambodia"
              className={inputCls}
            />
          </div>
        </div>

        {/* Single Google Maps Paste Field */}
        <div className="rounded-xl border border-gold/30 bg-ivory p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="maps-paste" className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
              <MapPin className="h-3.5 w-3.5 text-gold-dark" />
              <span>Paste ONE Google Maps link</span>
            </label>
            {form.map_direct_url && (
              <a
                href={form.map_direct_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald hover:underline"
              >
                <span>Open to verify</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <input
              id="maps-paste"
              type="text"
              value={mapPasteInput}
              onChange={(e) => setMapPasteInput(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (pasted) {
                  setTimeout(() => void handleParseMapLink(pasted), 20);
                }
              }}
              placeholder="https://maps.app.goo.gl/... or google.com/maps/place/..."
              className="flex-1 min-w-[200px] rounded-xl border border-gold/30 bg-cream px-3 py-2 text-xs text-charcoal focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleParseMapLink()}
              disabled={mapStatus.kind === "loading"}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-4 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft disabled:opacity-60 shrink-0"
            >
              {mapStatus.kind === "loading" && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              <span>Derive Map</span>
            </button>
          </div>
          <p className="text-[11px] text-muted">
            Accepts <code>maps.app.goo.gl</code>, <code>goo.gl/maps</code>, full{" "}
            <code>google.com/maps</code> place/coords URLs, or <code>lat, lng</code>.
          </p>

          {mapStatus.kind === "ok" && (
            <p className="text-[11px] text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{mapStatus.message}</span>
            </p>
          )}
          {mapStatus.kind === "error" && (
            <p className="text-[11px] text-red-600 inline-flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{mapStatus.message}</span>
            </p>
          )}

          {(form.map_direct_url || form.map_embed_url) && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowRawMapUrls((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-charcoal"
              >
                {showRawMapUrls ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                <span>{showRawMapUrls ? "Hide" : "Show"} derived direct &amp; embed URLs</span>
              </button>
              {showRawMapUrls && (
                <div className="mt-2 space-y-2">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-muted">
                      map_direct_url
                    </label>
                    <input
                      type="url"
                      value={form.map_direct_url}
                      onChange={(e) => onChange({ map_direct_url: e.target.value })}
                      className="w-full rounded-lg border border-gold/25 bg-cream px-2.5 py-1.5 font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-muted">
                      map_embed_url
                    </label>
                    <input
                      type="url"
                      value={form.map_embed_url}
                      onChange={(e) => onChange({ map_embed_url: e.target.value })}
                      className="w-full rounded-lg border border-gold/25 bg-cream px-2.5 py-1.5 font-mono text-[11px]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dress Code, Parking, Livestream & Thank You */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-charcoal">
          Guest Details &amp; Closing Note
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dress-kh" className={labelCls}>
              Dress Code (KH)
            </label>
            <input
              id="dress-kh"
              type="text"
              value={form.dress_code_kh}
              onChange={(e) => onChange({ dress_code_kh: e.target.value })}
              placeholder="ឧ. ពណ៌មាស / ពណ៌ភ្លុកដំរី"
              className={`${inputCls} font-khmer`}
            />
          </div>
          <div>
            <label htmlFor="dress-en" className={labelCls}>
              Dress Code (EN)
            </label>
            <input
              id="dress-en"
              type="text"
              value={form.dress_code_en}
              onChange={(e) => onChange({ dress_code_en: e.target.value })}
              placeholder="e.g. Formal / Ivory & Gold"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="parking-kh" className={labelCls}>
              Parking Info (KH)
            </label>
            <input
              id="parking-kh"
              type="text"
              value={form.parking_info_kh}
              onChange={(e) => onChange({ parking_info_kh: e.target.value })}
              placeholder="ឧ. មានចំណតរថយន្តធំទូលាយឥតគិតថ្លៃ"
              className={`${inputCls} font-khmer`}
            />
          </div>
          <div>
            <label htmlFor="parking-en" className={labelCls}>
              Parking Info (EN)
            </label>
            <input
              id="parking-en"
              type="text"
              value={form.parking_info_en}
              onChange={(e) => onChange({ parking_info_en: e.target.value })}
              placeholder="e.g. Complimentary valet parking available"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="livestream-url" className={labelCls}>
            Livestream URL (Optional)
          </label>
          <input
            id="livestream-url"
            type="url"
            value={form.livestream_url}
            onChange={(e) => onChange({ livestream_url: e.target.value })}
            placeholder="https://youtube.com/live/... or https://facebook.com/..."
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="thank-kh" className={labelCls}>
              Thank You Message (KH)
            </label>
            <textarea
              id="thank-kh"
              rows={3}
              value={form.thank_you_kh}
              onChange={(e) => onChange({ thank_you_kh: e.target.value })}
              placeholder="សូមថ្លែងអំណរគុណ..."
              className={`${inputCls} font-khmer resize-none`}
            />
          </div>
          <div>
            <label htmlFor="thank-en" className={labelCls}>
              Thank You Message (EN)
            </label>
            <textarea
              id="thank-en"
              rows={3}
              value={form.thank_you_en}
              onChange={(e) => onChange({ thank_you_en: e.target.value })}
              placeholder="Thank you sincerely for honoring our celebration..."
              className={`${inputCls} resize-none`}
            />
          </div>
        </div>
      </div>

      {/* Story Editor */}
      <div className="rounded-2xl border border-gold/25 bg-cream/65 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal">
              Love Story Milestones (story_json)
            </h3>
            <p className="text-[11px] text-muted">
              Optional timeline chapters with title, text, and photo.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({
                story_json: [
                  ...form.story_json,
                  {
                    year: String(new Date().getFullYear()),
                    title: "",
                    khmerTitle: "",
                    description: "",
                    descriptionKh: "",
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft"
          >
            <Plus className="h-3.5 w-3.5 text-gold-light" />
            <span>Add Chapter</span>
          </button>
        </div>

        {storyUploadError && (
          <p className="text-xs text-red-600 inline-flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> {storyUploadError}
          </p>
        )}

        <input
          ref={storyFileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            const idx = pendingStoryIdxRef.current;
            if (file && idx !== null) {
              void handleStoryPhotoUpload(idx, file);
            }
            e.target.value = "";
          }}
        />

        {form.story_json.length === 0 ? (
          <p className="text-xs text-muted py-3">
            No story milestones added yet. Click &ldquo;Add Chapter&rdquo; to add one.
          </p>
        ) : (
          <div className="space-y-3">
            {form.story_json.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-gold/25 bg-ivory p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gold-dark">
                    Chapter #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        story_json: form.story_json.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Year (e.g. 2024)"
                    value={item.year}
                    onChange={(e) =>
                      onChange({
                        story_json: form.story_json.map((s, i) =>
                          i === idx ? { ...s, year: e.target.value } : s
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="Title (EN)"
                    value={item.title}
                    onChange={(e) =>
                      onChange({
                        story_json: form.story_json.map((s, i) =>
                          i === idx ? { ...s, title: e.target.value } : s
                        ),
                      })
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    placeholder="ចំណងជើង (KH)"
                    value={item.khmerTitle}
                    onChange={(e) =>
                      onChange({
                        story_json: form.story_json.map((s, i) =>
                          i === idx ? { ...s, khmerTitle: e.target.value } : s
                        ),
                      })
                    }
                    className={`${inputCls} font-khmer`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <textarea
                    rows={2}
                    placeholder="Story text (EN)"
                    value={item.description}
                    onChange={(e) =>
                      onChange({
                        story_json: form.story_json.map((s, i) =>
                          i === idx ? { ...s, description: e.target.value } : s
                        ),
                      })
                    }
                    className={`${inputCls} resize-none`}
                  />
                  <textarea
                    rows={2}
                    placeholder="រឿងរ៉ាវ (KH)"
                    value={item.descriptionKh ?? ""}
                    onChange={(e) =>
                      onChange({
                        story_json: form.story_json.map((s, i) =>
                          i === idx ? { ...s, descriptionKh: e.target.value } : s
                        ),
                      })
                    }
                    className={`${inputCls} font-khmer resize-none`}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {item.photoUrl ? (
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.photoUrl}
                        alt={item.title || `Story ${idx + 1}`}
                        className="h-12 w-16 rounded-lg object-cover border border-gold/25"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            story_json: form.story_json.map((s, i) =>
                              i === idx ? { ...s, photoUrl: undefined } : s
                            ),
                          })
                        }
                        className="text-[11px] font-medium text-red-600 hover:underline"
                      >
                        Remove photo
                      </button>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    disabled={storyUploadingIdx === idx}
                    onClick={() => {
                      pendingStoryIdxRef.current = idx;
                      storyFileInputRef.current?.click();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-cream px-3 py-1.5 text-[11px] font-semibold text-charcoal hover:border-gold disabled:opacity-60"
                  >
                    {storyUploadingIdx === idx ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3 w-3 text-gold-dark" />
                    )}
                    <span>{item.photoUrl ? "Replace Photo" : "Upload Photo (Optional)"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
