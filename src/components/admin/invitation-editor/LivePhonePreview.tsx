"use client";

import { useState } from "react";
import { MailOpen, Eye, Globe, User } from "lucide-react";
import {
  PREVIEW_TEMPLATES,
  resolvePreviewSlug,
  type PreviewTemplateConfig,
  type SampleCouple,
} from "@/data/preview-templates";
import {
  buildGoogleMapsDirectUrl,
  buildGoogleMapsEmbedUrl,
  formatWeddingDateEn,
  formatWeddingDateKh,
  toCompactIsoDate,
} from "@/lib/date/format";
import type { SiteLang } from "@/lib/i18n/translations";
import { getTierPolicy } from "@/lib/pricing/tiers";
import { InvitationExperience } from "@/components/preview/InvitationExperience";
import type { InvitationFormState } from "./editor-helpers";

interface LivePhonePreviewProps {
  form: InvitationFormState;
}

/**
 * Renders the REAL InvitationExperience template inside a phone frame using
 * the owner's current unsaved form values.
 */
export function LivePhonePreview({ form }: LivePhonePreviewProps) {
  const [coverOpen, setCoverOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [lang, setLang] = useState<SiteLang>("kh");
  const [testGuestName, setTestGuestName] = useState("");

  const policy = getTierPolicy(form.package_tier);
  const baseSlug = resolvePreviewSlug(form.template_slug);
  const baseTemplate = PREVIEW_TEMPLATES[baseSlug];
  const compact = toCompactIsoDate(form.event_date);
  const query = `${form.venue_name} ${form.venue_address}`.trim() || "Phnom Penh";

  const template: PreviewTemplateConfig = {
    ...baseTemplate,
    tier: form.package_tier,
    venueName: form.venue_name || "Venue Name",
    venueAddress: form.venue_address || "Phnom Penh, Cambodia",
    mapEmbedUrl: form.map_embed_url || buildGoogleMapsEmbedUrl(query),
    mapDirectUrl: form.map_direct_url || buildGoogleMapsDirectUrl(query),
    musicTrack: form.music_title || baseTemplate.musicTrack,
    khmerLunarDate: form.khmer_lunar_date || undefined,
    dressCodeKh: form.dress_code_kh || undefined,
    dressCodeEn: form.dress_code_en || undefined,
    parkingKh: form.parking_info_kh || undefined,
    parkingEn: form.parking_info_en || undefined,
    rsvpDeadlineKh: form.rsvp_deadline || undefined,
    rsvpDeadlineEn: form.rsvp_deadline || undefined,
    livestreamUrl: form.livestream_url || undefined,
    thankYouKh: form.thank_you_kh || undefined,
    thankYouEn: form.thank_you_en || undefined,
    story: form.story_json,
    schedule:
      form.schedule_json.length > 0 ? form.schedule_json : baseTemplate.schedule,
  };

  const groomEn = form.groom_en || "Groom";
  const brideEn = form.bride_en || "Bride";
  const couple: SampleCouple = {
    id: "live-preview",
    groomEn,
    brideEn,
    groomKh: form.groom_kh || groomEn,
    brideKh: form.bride_kh || brideEn,
    monogram: `${groomEn[0] ?? "G"}&${brideEn[0] ?? "B"}`,
    isoDate: form.event_date || "2027-02-14",
    dateDisplay: formatWeddingDateEn(form.event_date || "2027-02-14"),
    isoStart: `${compact}T000000Z`,
    isoEnd: `${compact}T140000Z`,
    khmerDate: formatWeddingDateKh(form.event_date || "2027-02-14"),
    parentsGroom: form.parents_groom || "",
    parentsBride: form.parents_bride || "",
    bankAccountUsd: form.bank_account_usd || "",
    bankAccountKhr: form.bank_account_khr || "",
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Preview Controls */}
      <div className="w-full max-w-[360px] flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/25 bg-ivory px-3 py-2">
        <button
          type="button"
          onClick={() => setCoverOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-semibold text-ivory hover:bg-emerald-soft"
        >
          {coverOpen ? (
            <>
              <MailOpen className="h-3 w-3 text-gold-light" />
              <span>Show Cover</span>
            </>
          ) : (
            <>
              <Eye className="h-3 w-3 text-gold-light" />
              <span>Open Invite</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setLang((prev) => (prev === "kh" ? "en" : "kh"))}
          className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-cream px-2.5 py-1.5 text-[11px] font-semibold text-charcoal"
        >
          <Globe className="h-3 w-3 text-gold-dark" />
          <span>{lang === "kh" ? "KH" : "EN"}</span>
        </button>
      </div>

      {policy.includesPersonalizedGuestUrl && (
        <div className="w-full max-w-[360px] relative">
          <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
          <input
            type="text"
            value={testGuestName}
            onChange={(e) => setTestGuestName(e.target.value)}
            placeholder="Test ?to= guest name on cover..."
            className="w-full rounded-full border border-gold/30 bg-ivory pl-8 pr-3 py-1.5 text-xs font-khmer focus:border-gold focus:outline-none"
          />
        </div>
      )}

      {/* Sleek Phone Frame */}
      <div className="relative w-full max-w-[360px] h-[680px] rounded-[42px] border-[10px] border-[#1A1A19] bg-[#1A1A19] shadow-2xl overflow-hidden flex flex-col">
        {/* Top notch */}
        <div className="shrink-0 h-5 bg-[#1A1A19] flex items-center justify-center">
          <span className="h-2 w-16 rounded-full bg-[#2E2E2C]" />
        </div>

        <div className="flex-1 min-h-0 overflow-hidden rounded-[30px] bg-white">
          <InvitationExperience
            key={`${form.template_slug}-${form.package_tier}`}
            template={template}
            couple={couple}
            viewportMode="mobile"
            coverOpen={coverOpen}
            onOpenCover={() => {
              setCoverOpen(true);
              if (policy.includesMusic && form.music_url) {
                setMusicPlaying(true);
              }
            }}
            musicPlaying={musicPlaying}
            onToggleMusic={() => setMusicPlaying((prev) => !prev)}
            isDemo={false}
            containModals={true}
            showInlineElderToggle={false}
            invitedGuestName={
              policy.includesPersonalizedGuestUrl
                ? testGuestName.trim() || null
                : null
            }
            galleryPhotos={form.gallery_urls}
            khqrUsdUrl={policy.includesKhqr ? form.khqr_usd_url || null : null}
            khqrKhrUrl={policy.includesKhqr ? form.khqr_khr_url || null : null}
            musicUrl={policy.includesMusic ? form.music_url || null : null}
            lang={lang}
          />
        </div>
      </div>

      <p className="text-[11px] text-muted text-center">
        Live preview reflects unsaved changes • Template: <strong>{baseTemplate.name}</strong>
      </p>
    </div>
  );
}
