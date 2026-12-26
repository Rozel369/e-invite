"use client";

import type {
  DemoGalleryPhoto,
  ScheduleEvent,
  StoryMilestone,
} from "@/data/preview-templates";
import type { InvitationRow } from "@/lib/supabase/types";
import type { ParsedOrderPrefill } from "@/lib/invitations/order-parser";
import type { MediaUploadKind } from "@/lib/invitations/media-validation";
import { normalizeTierName, type TierName } from "@/lib/pricing/tiers";
import { computeExpiresAt } from "@/lib/invitations/limits";

export interface InvitationFormState {
  slug: string;
  template_slug: string;
  package_tier: TierName;
  groom_en: string;
  bride_en: string;
  groom_kh: string;
  bride_kh: string;
  parents_groom: string;
  parents_bride: string;
  event_date: string;
  khmer_lunar_date: string;
  dress_code_kh: string;
  dress_code_en: string;
  parking_info_kh: string;
  parking_info_en: string;
  rsvp_deadline: string;
  livestream_url: string;
  thank_you_kh: string;
  thank_you_en: string;
  venue_name: string;
  venue_address: string;
  map_embed_url: string;
  map_direct_url: string;
  story_json: StoryMilestone[];
  schedule_json: ScheduleEvent[];
  gallery_urls: DemoGalleryPhoto[];
  music_url: string;
  music_title: string;
  khqr_usd_url: string;
  khqr_khr_url: string;
  bank_account_usd: string;
  bank_account_khr: string;
  is_published: boolean;
  expires_at: string | null;
}

export function normalizeGalleryPhotos(
  raw: InvitationRow["gallery_urls"] | undefined
): DemoGalleryPhoto[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (typeof item === "string") {
        return {
          id: `photo-${idx}-${item.slice(-8)}`,
          src: item,
          alt: `Wedding photo ${idx + 1}`,
          captionKh: "",
          captionEn: `Photo ${idx + 1}`,
          aspect: "portrait" as const,
        };
      }
      if (item && typeof item === "object" && "src" in item && item.src) {
        return {
          id: item.id || `photo-${idx}`,
          src: String(item.src),
          alt: item.alt || `Wedding photo ${idx + 1}`,
          captionKh: item.captionKh || "",
          captionEn: item.captionEn || "",
          aspect: item.aspect || "portrait",
        };
      }
      return null;
    })
    .filter((p): p is DemoGalleryPhoto => Boolean(p && p.src));
}

export function invitationRowToFormState(row: InvitationRow): InvitationFormState {
  const tier = normalizeTierName(row.package_tier);
  return {
    slug: row.slug ?? "",
    template_slug: row.template_slug ?? "angkor-heritage",
    package_tier: tier,
    groom_en: row.groom_en ?? "",
    bride_en: row.bride_en ?? "",
    groom_kh: row.groom_kh ?? "",
    bride_kh: row.bride_kh ?? "",
    parents_groom: row.parents_groom ?? "",
    parents_bride: row.parents_bride ?? "",
    event_date: row.event_date ?? "2027-02-14",
    khmer_lunar_date: row.khmer_lunar_date ?? "",
    dress_code_kh: row.dress_code_kh ?? "",
    dress_code_en: row.dress_code_en ?? "",
    parking_info_kh: row.parking_info_kh ?? "",
    parking_info_en: row.parking_info_en ?? "",
    rsvp_deadline: row.rsvp_deadline ?? "",
    livestream_url: row.livestream_url ?? "",
    thank_you_kh: row.thank_you_kh ?? "",
    thank_you_en: row.thank_you_en ?? "",
    venue_name: row.venue_name ?? "",
    venue_address: row.venue_address ?? "",
    map_embed_url: row.map_embed_url ?? "",
    map_direct_url: row.map_direct_url ?? "",
    story_json: Array.isArray(row.story_json) ? row.story_json : [],
    schedule_json: Array.isArray(row.schedule_json) ? row.schedule_json : [],
    gallery_urls: normalizeGalleryPhotos(row.gallery_urls),
    music_url: row.music_url ?? "",
    music_title: row.music_title ?? "",
    khqr_usd_url: row.khqr_usd_url ?? "",
    khqr_khr_url: row.khqr_khr_url ?? "",
    bank_account_usd: row.bank_account_usd ?? "",
    bank_account_khr: row.bank_account_khr ?? "",
    is_published: Boolean(row.is_published),
    expires_at: row.expires_at ?? computeExpiresAt(row.event_date, tier),
  };
}

export function buildEmptyFormState(
  prefill?: ParsedOrderPrefill | null
): InvitationFormState {
  const tier: TierName = prefill?.packageTier ?? "Premium";
  const eventDate = prefill?.eventDate ?? "2027-02-14";
  return {
    slug: prefill?.slugSuggestion ?? "",
    template_slug: prefill?.templateSlug ?? "angkor-heritage",
    package_tier: tier,
    groom_en: prefill?.groomEn ?? "",
    bride_en: prefill?.brideEn ?? "",
    groom_kh: prefill?.groomKh ?? "",
    bride_kh: prefill?.brideKh ?? "",
    parents_groom: "",
    parents_bride: "",
    event_date: eventDate,
    khmer_lunar_date: "",
    dress_code_kh: "",
    dress_code_en: "",
    parking_info_kh: "",
    parking_info_en: "",
    rsvp_deadline: "",
    livestream_url: "",
    thank_you_kh: "",
    thank_you_en: "",
    venue_name: prefill?.venueName ?? "",
    venue_address: prefill?.venueAddress ?? "Phnom Penh, Cambodia",
    map_embed_url: "",
    map_direct_url: "",
    story_json: [],
    schedule_json: [],
    gallery_urls: [],
    music_url: "",
    music_title: "",
    khqr_usd_url: "",
    khqr_khr_url: "",
    bank_account_usd: "",
    bank_account_khr: "",
    is_published: false,
    expires_at: computeExpiresAt(eventDate, tier),
  };
}

export interface UploadedMediaResponse {
  ok: boolean;
  publicUrl?: string;
  path?: string;
  format?: string;
  size?: number;
  error?: string;
}

/**
 * Uploads a single validated file via the admin-only `/api/admin/media` endpoint
 * with real XMLHttpRequest upload progress reporting.
 */
export function uploadAdminMediaWithProgress(params: {
  file: File;
  kind: MediaUploadKind;
  packageTier: TierName;
  onProgress?: (percent: number) => void;
}): Promise<UploadedMediaResponse> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media", true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && params.onProgress) {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        params.onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as UploadedMediaResponse;
        if (xhr.status >= 200 && xhr.status < 300 && json.ok) {
          resolve(json);
        } else {
          resolve({
            ok: false,
            error: json.error || `Upload failed (HTTP ${xhr.status}).`,
          });
        }
      } catch {
        resolve({
          ok: false,
          error: `Upload failed (HTTP ${xhr.status}).`,
        });
      }
    };

    xhr.onerror = () => {
      resolve({ ok: false, error: "Network error during upload." });
    };

    const formData = new FormData();
    formData.append("file", params.file);
    formData.append("kind", params.kind);
    formData.append("packageTier", params.packageTier);
    xhr.send(formData);
  });
}

export async function deleteAdminMediaFile(publicUrl: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const res = await fetch("/api/admin/media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicUrl }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    return json;
  } catch {
    return { ok: false, error: "Network error deleting storage file." };
  }
}

export function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
