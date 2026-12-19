"use client";

import { useState } from "react";
import {
  PREVIEW_TEMPLATES,
  resolvePreviewSlug,
  type DemoGalleryPhoto,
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
import type { InvitationRow } from "@/lib/supabase/types";
import { InvitationExperience } from "@/components/preview/InvitationExperience";

interface LiveInvitationClientProps {
  invitation: InvitationRow;
  invitedGuestName: string | null;
}

function normalizeGallery(
  raw: InvitationRow["gallery_urls"]
): DemoGalleryPhoto[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === "string") {
        return {
          id: `photo-${idx}`,
          src: item,
          alt: `Wedding photo ${idx + 1}`,
          captionKh: "",
          captionEn: `Photo ${idx + 1}`,
          aspect: "portrait" as const,
        };
      }
      if (item && typeof item === "object" && "src" in item) {
        return item;
      }
      return null;
    })
    .filter((p): p is DemoGalleryPhoto => Boolean(p && p.src));
}

export function LiveInvitationClient({
  invitation,
  invitedGuestName,
}: LiveInvitationClientProps) {
  const [coverOpen, setCoverOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const baseSlug = resolvePreviewSlug(invitation.template_slug);
  const baseTemplate = PREVIEW_TEMPLATES[baseSlug];
  const compact = toCompactIsoDate(invitation.event_date);
  const query = `${invitation.venue_name} ${invitation.venue_address}`.trim();

  const template: PreviewTemplateConfig = {
    ...baseTemplate,
    tier: invitation.package_tier,
    venueName: invitation.venue_name,
    venueAddress: invitation.venue_address,
    mapEmbedUrl: invitation.map_embed_url || buildGoogleMapsEmbedUrl(query),
    mapDirectUrl: invitation.map_direct_url || buildGoogleMapsDirectUrl(query),
    musicTrack: invitation.music_title || baseTemplate.musicTrack,
    khmerLunarDate: invitation.khmer_lunar_date ?? undefined,
    dressCodeKh: invitation.dress_code_kh ?? undefined,
    dressCodeEn: invitation.dress_code_en ?? undefined,
    parkingKh: invitation.parking_info_kh ?? undefined,
    parkingEn: invitation.parking_info_en ?? undefined,
    rsvpDeadlineKh: invitation.rsvp_deadline ?? undefined,
    rsvpDeadlineEn: invitation.rsvp_deadline ?? undefined,
    livestreamUrl: invitation.livestream_url ?? undefined,
    thankYouKh: invitation.thank_you_kh ?? undefined,
    thankYouEn: invitation.thank_you_en ?? undefined,
    story:
      Array.isArray(invitation.story_json) && invitation.story_json.length > 0
        ? invitation.story_json
        : [],
    schedule:
      Array.isArray(invitation.schedule_json) &&
      invitation.schedule_json.length > 0
        ? invitation.schedule_json
        : baseTemplate.schedule,
  };

  const couple: SampleCouple = {
    id: invitation.id,
    groomEn: invitation.groom_en,
    brideEn: invitation.bride_en,
    groomKh: invitation.groom_kh || invitation.groom_en,
    brideKh: invitation.bride_kh || invitation.bride_en,
    monogram: `${invitation.groom_en[0] ?? ""}&${invitation.bride_en[0] ?? ""}`,
    isoDate: invitation.event_date,
    dateDisplay: formatWeddingDateEn(invitation.event_date),
    isoStart: `${compact}T000000Z`,
    isoEnd: `${compact}T140000Z`,
    khmerDate: formatWeddingDateKh(invitation.event_date),
    parentsGroom: invitation.parents_groom || "",
    parentsBride: invitation.parents_bride || "",
    bankAccountUsd: invitation.bank_account_usd || "",
    bankAccountKhr: invitation.bank_account_khr || "",
  };

  const handleOpenCover = () => {
    setCoverOpen(true);
    if (invitation.package_tier !== "Basic" && invitation.music_url) {
      setMusicPlaying(true);
    }
  };

  return (
    <div className="h-screen w-full overflow-hidden">
      <InvitationExperience
        template={template}
        couple={couple}
        viewportMode="desktop"
        coverOpen={coverOpen}
        onOpenCover={handleOpenCover}
        musicPlaying={musicPlaying}
        onToggleMusic={() => setMusicPlaying((prev) => !prev)}
        isDemo={false}
        liveInvitationId={invitation.id}
        invitedGuestName={invitedGuestName}
        galleryPhotos={normalizeGallery(invitation.gallery_urls)}
        khqrUsdUrl={invitation.khqr_usd_url}
        khqrKhrUrl={invitation.khqr_khr_url}
        musicUrl={invitation.music_url}
      />
    </div>
  );
}
