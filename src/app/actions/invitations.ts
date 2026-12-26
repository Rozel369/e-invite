"use server";

import { randomUUID } from "node:crypto";
import { requireAdminServer } from "@/lib/supabase/admin-auth";
import { MEDIA_BUCKET } from "@/lib/supabase/config";
import type {
  InvitationGuestRow,
  InvitationRow,
  OrderRsvpRow,
  OrderStatus,
  OrderStatusNote,
} from "@/lib/supabase/types";
import {
  computeExpiresAt,
  isSafeHttpOrRelativeUrl,
  isValidSlug,
  slugifyInvitationSlug,
  validateInvitationTierLimits,
} from "@/lib/invitations/limits";
import {
  isAllowedGoogleMapsHost,
  isShortGoogleMapsUrl,
  parseGoogleMapsInput,
} from "@/lib/invitations/maps";
import { normalizeTierName, type TierName } from "@/lib/pricing/tiers";
import type {
  DemoGalleryPhoto,
  ScheduleEvent,
  StoryMilestone,
} from "@/data/preview-templates";

export interface InvitationEditorPayload {
  slug: string;
  template_slug: string;
  package_tier: TierName;
  groom_en: string;
  bride_en: string;
  groom_kh: string;
  bride_kh: string;
  parents_groom: string | null;
  parents_bride: string | null;
  event_date: string;
  khmer_lunar_date: string | null;
  dress_code_kh: string | null;
  dress_code_en: string | null;
  parking_info_kh: string | null;
  parking_info_en: string | null;
  rsvp_deadline: string | null;
  livestream_url: string | null;
  thank_you_kh: string | null;
  thank_you_en: string | null;
  venue_name: string;
  venue_address: string;
  map_embed_url: string | null;
  map_direct_url: string | null;
  story_json: StoryMilestone[];
  schedule_json: ScheduleEvent[];
  gallery_urls: DemoGalleryPhoto[];
  music_url: string | null;
  music_title: string | null;
  khqr_usd_url: string | null;
  khqr_khr_url: string | null;
  bank_account_usd: string | null;
  bank_account_khr: string | null;
  is_published: boolean;
  expires_at?: string | null;
  recalculate_expiry?: boolean;
}

export interface ActionResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  warning?: string;
  migrationMissing?: boolean;
}

function cleanText(raw: string | null | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function validateInvitationPayload(
  payload: InvitationEditorPayload
): { ok: boolean; error?: string; cleanSlug: string } {
  const cleanSlug = slugifyInvitationSlug(payload.slug);
  if (!isValidSlug(cleanSlug)) {
    return {
      ok: false,
      cleanSlug,
      error:
        "URL slug must be 2–80 characters using lowercase letters, numbers, and hyphens only.",
    };
  }

  if (!payload.groom_en?.trim() || !payload.bride_en?.trim()) {
    return {
      ok: false,
      cleanSlug,
      error: "Both Groom and Bride English names are required.",
    };
  }

  if (
    payload.groom_en.trim().length > 80 ||
    payload.bride_en.trim().length > 80
  ) {
    return {
      ok: false,
      cleanSlug,
      error: "Couple English names must be 80 characters or fewer.",
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.event_date?.trim() ?? "")) {
    return {
      ok: false,
      cleanSlug,
      error: "Please enter a valid wedding date (YYYY-MM-DD).",
    };
  }

  if (!payload.venue_name?.trim() || !payload.venue_address?.trim()) {
    return {
      ok: false,
      cleanSlug,
      error: "Both venue name and venue address are required.",
    };
  }

  // URL safety checks (block javascript:, data:, etc.)
  const urlsToCheck: [string, string | null | undefined][] = [
    ["Livestream URL", payload.livestream_url],
    ["Map embed URL", payload.map_embed_url],
    ["Map direct URL", payload.map_direct_url],
    ["Music URL", payload.music_url],
    ["KHQR USD URL", payload.khqr_usd_url],
    ["KHQR KHR URL", payload.khqr_khr_url],
  ];
  for (const [label, url] of urlsToCheck) {
    if (!isSafeHttpOrRelativeUrl(url)) {
      return {
        ok: false,
        cleanSlug,
        error: `${label} must be a valid http/https URL.`,
      };
    }
  }

  for (const photo of payload.gallery_urls ?? []) {
    if (!isSafeHttpOrRelativeUrl(photo.src)) {
      return {
        ok: false,
        cleanSlug,
        error: "One or more gallery photo URLs are invalid.",
      };
    }
  }

  for (const item of payload.story_json ?? []) {
    if (!isSafeHttpOrRelativeUrl(item.photoUrl)) {
      return {
        ok: false,
        cleanSlug,
        error: "One or more story photo URLs are invalid.",
      };
    }
  }

  for (const ev of payload.schedule_json ?? []) {
    if (!isSafeHttpOrRelativeUrl(ev.mapDirectUrl)) {
      return {
        ok: false,
        cleanSlug,
        error: `Schedule event "${ev.title || ev.khmerTitle}" has an invalid map URL.`,
      };
    }
  }

  // Package tier enforcement (server-side hard stop)
  const tierCheck = validateInvitationTierLimits({
    package_tier: payload.package_tier,
    gallery_count: (payload.gallery_urls ?? []).length,
    music_url: payload.music_url,
    music_title: payload.music_title,
    khqr_usd_url: payload.khqr_usd_url,
    khqr_khr_url: payload.khqr_khr_url,
    bank_account_usd: payload.bank_account_usd,
    bank_account_khr: payload.bank_account_khr,
  });

  if (!tierCheck.ok) {
    return {
      ok: false,
      cleanSlug,
      error: tierCheck.errors.join(" "),
    };
  }

  return { ok: true, cleanSlug };
}

function buildDbInvitationRow(
  payload: InvitationEditorPayload,
  cleanSlug: string,
  expiresAt: string | null
) {
  const tier = normalizeTierName(payload.package_tier);
  return {
    slug: cleanSlug,
    template_slug: payload.template_slug.trim() || "angkor-heritage",
    package_tier: tier,
    groom_en: payload.groom_en.trim(),
    bride_en: payload.bride_en.trim(),
    groom_kh: payload.groom_kh.trim(),
    bride_kh: payload.bride_kh.trim(),
    parents_groom: cleanText(payload.parents_groom),
    parents_bride: cleanText(payload.parents_bride),
    event_date: payload.event_date.trim(),
    khmer_lunar_date: cleanText(payload.khmer_lunar_date),
    dress_code_kh: cleanText(payload.dress_code_kh),
    dress_code_en: cleanText(payload.dress_code_en),
    parking_info_kh: cleanText(payload.parking_info_kh),
    parking_info_en: cleanText(payload.parking_info_en),
    rsvp_deadline: cleanText(payload.rsvp_deadline),
    livestream_url: cleanText(payload.livestream_url),
    thank_you_kh: cleanText(payload.thank_you_kh),
    thank_you_en: cleanText(payload.thank_you_en),
    venue_name: payload.venue_name.trim(),
    venue_address: payload.venue_address.trim(),
    map_embed_url: cleanText(payload.map_embed_url),
    map_direct_url: cleanText(payload.map_direct_url),
    story_json: Array.isArray(payload.story_json) ? payload.story_json : [],
    schedule_json: Array.isArray(payload.schedule_json)
      ? payload.schedule_json
      : [],
    gallery_urls: Array.isArray(payload.gallery_urls)
      ? payload.gallery_urls
      : [],
    music_url: cleanText(payload.music_url),
    music_title: cleanText(payload.music_title),
    khqr_usd_url: cleanText(payload.khqr_usd_url),
    khqr_khr_url: cleanText(payload.khqr_khr_url),
    bank_account_usd: cleanText(payload.bank_account_usd),
    bank_account_khr: cleanText(payload.bank_account_khr),
    is_published: Boolean(payload.is_published),
    expires_at: expiresAt,
  };
}

export async function checkInvitationSlugAction(
  slug: string,
  excludeId?: string
): Promise<ActionResult<{ available: boolean; normalizedSlug: string }>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const normalizedSlug = slugifyInvitationSlug(slug);
  if (!isValidSlug(normalizedSlug)) {
    return {
      ok: true,
      data: { available: false, normalizedSlug },
    };
  }

  let query = auth.supabase
    .from("invitations")
    .select("id")
    .eq("slug", normalizedSlug)
    .limit(1);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query;
  if (error) {
    return { ok: false, error: error.message };
  }

  return {
    ok: true,
    data: {
      available: !data || data.length === 0,
      normalizedSlug,
    },
  };
}

export async function createInvitationAction(
  payload: InvitationEditorPayload,
  options?: { orderId?: string | null }
): Promise<ActionResult<InvitationRow>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const validation = validateInvitationPayload(payload);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const tier = normalizeTierName(payload.package_tier);
  const expiresAt =
    payload.expires_at && !payload.recalculate_expiry
      ? payload.expires_at
      : computeExpiresAt(payload.event_date, tier);

  const row = buildDbInvitationRow(payload, validation.cleanSlug, expiresAt);

  const { data, error } = await auth.supabase
    .from("invitations")
    .insert(row)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `Slug "/i/${validation.cleanSlug}" is already taken. Choose a different URL slug.`,
      };
    }
    return { ok: false, error: error.message };
  }

  const created = data as InvitationRow;
  let warning: string | undefined;

  // Link order <-> invitation & move pending/contacted -> in_progress
  if (options?.orderId) {
    const { data: orderData } = await auth.supabase
      .from("orders_rsvps")
      .select("id, status")
      .eq("id", options.orderId)
      .maybeSingle();

    const nextStatus: OrderStatus | undefined =
      orderData &&
      (orderData.status === "pending" || orderData.status === "contacted")
        ? "in_progress"
        : undefined;

    const updatePatch: Record<string, unknown> = {
      invitation_id: created.id,
    };
    if (nextStatus) updatePatch.status = nextStatus;

    const { error: linkError } = await auth.supabase
      .from("orders_rsvps")
      .update(updatePatch)
      .eq("id", options.orderId);

    if (linkError) {
      // Fallback: if additive migration hasn't added invitation_id yet, still update status
      if (linkError.message.toLowerCase().includes("invitation_id")) {
        warning =
          "Invitation created, but order linking requires running migration 20261226_admin_invitation_editor.sql in Supabase.";
        if (nextStatus) {
          await auth.supabase
            .from("orders_rsvps")
            .update({ status: nextStatus })
            .eq("id", options.orderId);
        }
      } else {
        warning = `Invitation created, but failed to link order: ${linkError.message}`;
      }
    }
  }

  return { ok: true, data: created, warning };
}

export async function updateInvitationAction(
  id: string,
  payload: InvitationEditorPayload
): Promise<ActionResult<InvitationRow>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const validation = validateInvitationPayload(payload);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const tier = normalizeTierName(payload.package_tier);
  const expiresAt =
    payload.recalculate_expiry || !payload.expires_at
      ? computeExpiresAt(payload.event_date, tier)
      : payload.expires_at;

  const row = buildDbInvitationRow(payload, validation.cleanSlug, expiresAt);

  const { data, error } = await auth.supabase
    .from("invitations")
    .update(row)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: `Slug "/i/${validation.cleanSlug}" is already taken by another invitation.`,
      };
    }
    return { ok: false, error: error.message };
  }

  return { ok: true, data: data as InvitationRow };
}

export async function setInvitationPublishedAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult<InvitationRow>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (isPublished) {
    // Re-validate tier limits before allowing publish
    const { data: existing, error: fetchErr } = await auth.supabase
      .from("invitations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { ok: false, error: fetchErr?.message || "Invitation not found." };
    }

    const inv = existing as InvitationRow;
    const tierCheck = validateInvitationTierLimits({
      package_tier: normalizeTierName(inv.package_tier),
      gallery_count: Array.isArray(inv.gallery_urls)
        ? inv.gallery_urls.length
        : 0,
      music_url: inv.music_url,
      music_title: inv.music_title,
      khqr_usd_url: inv.khqr_usd_url,
      khqr_khr_url: inv.khqr_khr_url,
      bank_account_usd: inv.bank_account_usd,
      bank_account_khr: inv.bank_account_khr,
    });
    if (!tierCheck.ok) {
      return { ok: false, error: tierCheck.errors.join(" ") };
    }
  }

  const { data, error } = await auth.supabase
    .from("invitations")
    .update({ is_published: isPublished })
    .eq("id", id)
    .select()
    .single();

  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as InvitationRow };
}

export async function duplicateInvitationAsDraftAction(
  sourceId: string
): Promise<ActionResult<InvitationRow>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data: source, error: fetchErr } = await auth.supabase
    .from("invitations")
    .select("*")
    .eq("id", sourceId)
    .maybeSingle();

  if (fetchErr || !source) {
    return { ok: false, error: fetchErr?.message || "Source invitation not found." };
  }

  const s = source as InvitationRow;
  const suffix = randomUUID().slice(0, 5);
  const newSlug = slugifyInvitationSlug(`${s.slug}-copy-${suffix}`).slice(0, 80);

  const { data: inserted, error: insertErr } = await auth.supabase
    .from("invitations")
    .insert({
      slug: newSlug,
      template_slug: s.template_slug,
      package_tier: s.package_tier,
      groom_en: s.groom_en,
      bride_en: s.bride_en,
      groom_kh: s.groom_kh,
      bride_kh: s.bride_kh,
      parents_groom: s.parents_groom,
      parents_bride: s.parents_bride,
      event_date: s.event_date,
      khmer_lunar_date: s.khmer_lunar_date,
      dress_code_kh: s.dress_code_kh,
      dress_code_en: s.dress_code_en,
      parking_info_kh: s.parking_info_kh,
      parking_info_en: s.parking_info_en,
      rsvp_deadline: s.rsvp_deadline,
      livestream_url: s.livestream_url,
      thank_you_kh: s.thank_you_kh,
      thank_you_en: s.thank_you_en,
      venue_name: s.venue_name,
      venue_address: s.venue_address,
      map_embed_url: s.map_embed_url,
      map_direct_url: s.map_direct_url,
      story_json: s.story_json ?? [],
      schedule_json: s.schedule_json ?? [],
      gallery_urls: s.gallery_urls ?? [],
      music_url: s.music_url,
      music_title: s.music_title,
      khqr_usd_url: s.khqr_usd_url,
      khqr_khr_url: s.khqr_khr_url,
      bank_account_usd: s.bank_account_usd,
      bank_account_khr: s.bank_account_khr,
      is_published: false,
      expires_at: computeExpiresAt(
        s.event_date,
        normalizeTierName(s.package_tier)
      ),
    })
    .select()
    .single();

  if (insertErr) return { ok: false, error: insertErr.message };
  return { ok: true, data: inserted as InvitationRow };
}

export async function deleteInvitationAction(
  id: string
): Promise<ActionResult> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("invitations")
    .delete()
    .eq("id", id);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export interface StoredMusicTrack {
  name: string;
  path: string;
  publicUrl: string;
  size: number | null;
}

/**
 * Lists previously uploaded MP3/M4A tracks inside `e-invite-media/invitations/music`
 * so the owner can reuse a track without re-uploading.
 */
export async function listUploadedMusicAction(): Promise<
  ActionResult<StoredMusicTrack[]>
> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data, error } = await auth.supabase.storage
    .from(MEDIA_BUCKET)
    .list("invitations/music", {
      limit: 50,
      sortBy: { column: "created_at", order: "desc" },
    });

  if (error) {
    return { ok: true, data: [] };
  }

  const tracks: StoredMusicTrack[] = (data ?? [])
    .filter((item) => /\.(mp3|m4a)$/i.test(item.name))
    .map((item) => {
      const path = `invitations/music/${item.name}`;
      const {
        data: { publicUrl },
      } = auth.supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      return {
        name: item.name,
        path,
        publicUrl,
        size:
          typeof item.metadata?.size === "number" ? item.metadata.size : null,
      };
    });

  return { ok: true, data: tracks };
}

/**
 * SSRF-safe Google Maps short-link resolver (admin-only).
 * Follows redirects strictly while enforcing Google Maps host allowlisting on EVERY hop.
 */
export async function resolveGoogleMapsLinkAction(
  rawInput: string
): Promise<
  ActionResult<{
    directUrl: string;
    embedUrl: string;
    resolvedUrl: string;
    label: string;
    coords: { lat: number; lng: number } | null;
  }>
> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const initial = parseGoogleMapsInput(rawInput);
  if (initial.ok && initial.directUrl && initial.embedUrl) {
    return {
      ok: true,
      data: {
        directUrl: initial.directUrl,
        embedUrl: initial.embedUrl,
        resolvedUrl: rawInput.trim(),
        label: initial.label || initial.query || "Google Maps location",
        coords: initial.coords,
      },
    };
  }

  if (!initial.isShortLink) {
    return { ok: false, error: initial.error || "Invalid Google Maps link." };
  }

  let currentUrl = rawInput.trim();
  const MAX_HOPS = 5;

  try {
    for (let hop = 0; hop < MAX_HOPS; hop += 1) {
      const parsedCurrent = new URL(currentUrl);
      if (
        (parsedCurrent.protocol !== "https:" &&
          parsedCurrent.protocol !== "http:") ||
        !isAllowedGoogleMapsHost(parsedCurrent.hostname)
      ) {
        return {
          ok: false,
          error: "Short link redirected outside Google Maps domains (blocked).",
        };
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "AnhcheunhAdminMapResolver/1.0" },
      });
      clearTimeout(timeout);

      const location = res.headers.get("location");
      if (location && res.status >= 300 && res.status < 400) {
        currentUrl = new URL(location, currentUrl).toString();
        if (!isShortGoogleMapsUrl(currentUrl)) {
          const parsedDest = parseGoogleMapsInput(currentUrl);
          if (parsedDest.ok && parsedDest.directUrl && parsedDest.embedUrl) {
            return {
              ok: true,
              data: {
                directUrl: parsedDest.directUrl,
                embedUrl: parsedDest.embedUrl,
                resolvedUrl: currentUrl,
                label:
                  parsedDest.label || parsedDest.query || "Google Maps location",
                coords: parsedDest.coords,
              },
            };
          }
        }
        continue;
      }

      const parsedFinal = parseGoogleMapsInput(currentUrl);
      if (parsedFinal.ok && parsedFinal.directUrl && parsedFinal.embedUrl) {
        return {
          ok: true,
          data: {
            directUrl: parsedFinal.directUrl,
            embedUrl: parsedFinal.embedUrl,
            resolvedUrl: currentUrl,
            label:
              parsedFinal.label || parsedFinal.query || "Google Maps location",
            coords: parsedFinal.coords,
          },
        };
      }
      break;
    }

    return {
      ok: false,
      error:
        "Could not resolve a pinned place from that short link. Open it in Google Maps, copy the full address-bar URL, and paste it here.",
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.name === "AbortError"
          ? "Timed out resolving short Google Maps link. Try pasting the full URL instead."
          : "Failed to resolve short Google Maps link. Try pasting the full URL instead.",
    };
  }
}

/**
 * Admin-only guest list actions (persists in `invitation_guests`, zero public access).
 */
export async function getInvitationGuestsAction(
  invitationId: string
): Promise<ActionResult<InvitationGuestRow[]>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("invitation_guests")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: true });

  if (error) {
    const missing = error.message.toLowerCase().includes("invitation_guests");
    return {
      ok: false,
      error: missing
        ? "Run migration 20261226_admin_invitation_editor.sql to persist guest lists in the database."
        : error.message,
      migrationMissing: missing,
    };
  }

  return { ok: true, data: (data ?? []) as InvitationGuestRow[] };
}

export async function addInvitationGuestsAction(
  invitationId: string,
  names: string[]
): Promise<ActionResult<InvitationGuestRow[]>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const cleanNames = names
    .map((n) => n.trim().slice(0, 80))
    .filter(Boolean);

  if (cleanNames.length === 0) {
    return { ok: false, error: "No valid guest names provided." };
  }

  const rows = cleanNames.map((guest_name) => ({
    invitation_id: invitationId,
    guest_name,
  }));

  const { data, error } = await auth.supabase
    .from("invitation_guests")
    .insert(rows)
    .select();

  if (error) {
    const missing = error.message.toLowerCase().includes("invitation_guests");
    return {
      ok: false,
      error: missing
        ? "Run migration 20261226_admin_invitation_editor.sql to save imported guests. Generated links are still usable below right now."
        : error.message,
      migrationMissing: missing,
    };
  }

  return { ok: true, data: (data ?? []) as InvitationGuestRow[] };
}

export async function deleteInvitationGuestAction(
  guestId: string
): Promise<ActionResult> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("invitation_guests")
    .delete()
    .eq("id", guestId);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/**
 * Updates order status with timestamped note history and published-invitation guard on Complete.
 */
export async function updateOrderStatusAction(params: {
  orderId: string;
  newStatus?: OrderStatus;
  noteText?: string;
  forceComplete?: boolean;
}): Promise<ActionResult<OrderRsvpRow>> {
  const auth = await requireAdminServer();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data: existing, error: fetchErr } = await auth.supabase
    .from("orders_rsvps")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return { ok: false, error: fetchErr?.message || "Order not found." };
  }

  const order = existing as OrderRsvpRow;
  const targetStatus = params.newStatus ?? order.status;

  // Guard: completing requires a linked published invitation unless explicitly confirmed
  if (targetStatus === "completed" && !params.forceComplete) {
    if (!order.invitation_id) {
      return {
        ok: false,
        warning:
          "This order has no linked invitation yet. Create or link a published invitation before marking Completed.",
        error:
          "No linked invitation found. Create and publish the invitation first (or confirm override).",
      };
    }

    const { data: linkedInv } = await auth.supabase
      .from("invitations")
      .select("id, slug, is_published")
      .eq("id", order.invitation_id)
      .maybeSingle();

    if (!linkedInv || !linkedInv.is_published) {
      return {
        ok: false,
        warning:
          "The linked invitation is still a Draft (not published). Publish it before marking Completed.",
        error:
          "Linked invitation is not published yet. Publish it first (or confirm override).",
      };
    }
  }

  const updatePatch: Record<string, unknown> = {};
  if (params.newStatus) {
    updatePatch.status = params.newStatus;
  }

  const existingNotes: OrderStatusNote[] = Array.isArray(order.status_notes_json)
    ? order.status_notes_json
    : [];

  if (params.noteText?.trim()) {
    const newNote: OrderStatusNote = {
      id: randomUUID(),
      text: params.noteText.trim().slice(0, 500),
      status: targetStatus,
      author: auth.user.email ?? "admin",
      created_at: new Date().toISOString(),
    };
    updatePatch.status_notes_json = [newNote, ...existingNotes];
  }

  if (Object.keys(updatePatch).length === 0) {
    return { ok: true, data: order };
  }

  const { data: updated, error: updErr } = await auth.supabase
    .from("orders_rsvps")
    .update(updatePatch)
    .eq("id", params.orderId)
    .select()
    .single();

  if (updErr) {
    // Graceful fallback if migration hasn't added status_notes_json yet
    if (
      updErr.message.toLowerCase().includes("status_notes_json") &&
      params.newStatus
    ) {
      const { data: fallbackUpdated, error: fbErr } = await auth.supabase
        .from("orders_rsvps")
        .update({ status: params.newStatus })
        .eq("id", params.orderId)
        .select()
        .single();
      if (fbErr) return { ok: false, error: fbErr.message };
      return {
        ok: true,
        data: fallbackUpdated as OrderRsvpRow,
        warning:
          "Status updated, but saving timestamped notes requires running migration 20261226_admin_invitation_editor.sql.",
      };
    }
    return { ok: false, error: updErr.message };
  }

  return { ok: true, data: updated as OrderRsvpRow };
}
