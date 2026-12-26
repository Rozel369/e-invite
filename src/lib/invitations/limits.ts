import { getTierPolicy, normalizeTierName, type TierName } from "../pricing/tiers.ts";

export const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,79}$/;

/**
 * Returns the maximum allowed gallery photos for a package tier.
 * `null` indicates unlimited photos (VIP Custom).
 */
export function getGalleryLimit(tier: string | null | undefined): number | null {
  const normalized = normalizeTierName(tier);
  if (normalized === "Basic") return 8;
  if (normalized === "Premium") return 25;
  return null;
}

export function formatGalleryLimitLabel(tier: string | null | undefined): string {
  const limit = getGalleryLimit(tier);
  return limit === null ? "Unlimited" : String(limit);
}

/**
 * Validates that a URL is either empty, a root-relative path, or http/https.
 * Rejects javascript:, data:, vbscript:, etc.
 */
export function isSafeHttpOrRelativeUrl(raw: string | null | undefined): boolean {
  if (!raw || !raw.trim()) return true;
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidSlug(raw: string): boolean {
  return SLUG_REGEX.test(raw.trim());
}

export function slugifyInvitationSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Computes auto-expiry ISO timestamp from event date (YYYY-MM-DD):
 * - Basic: +6 months
 * - Premium / VIP Custom: +12 months
 */
export function computeExpiresAt(
  eventDate: string,
  tier: TierName
): string {
  const policy = getTierPolicy(tier);
  const parts = eventDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const baseDate = parts
    ? new Date(
        Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
      )
    : new Date();
  return new Date(
    Date.UTC(
      baseDate.getUTCFullYear(),
      baseDate.getUTCMonth() + policy.hostingMonths,
      baseDate.getUTCDate(),
      23,
      59,
      59
    )
  ).toISOString();
}

export interface ExpiryStatus {
  state: "none" | "expired" | "expiring_soon" | "active";
  daysRemaining: number | null;
  label: string;
}

export function getExpiryStatus(
  expiresAt: string | null | undefined,
  nowMs: number = Date.now()
): ExpiryStatus {
  if (!expiresAt) {
    return { state: "none", daysRemaining: null, label: "No expiry" };
  }
  const expMs = new Date(expiresAt).getTime();
  if (Number.isNaN(expMs)) {
    return { state: "none", daysRemaining: null, label: "Invalid date" };
  }
  const diffDays = Math.ceil((expMs - nowMs) / (1000 * 60 * 60 * 24));
  const shortDate = expiresAt.slice(0, 10);
  if (diffDays < 0) {
    return {
      state: "expired",
      daysRemaining: diffDays,
      label: `Expired (${shortDate})`,
    };
  }
  if (diffDays <= 30) {
    return {
      state: "expiring_soon",
      daysRemaining: diffDays,
      label: `Expires in ${diffDays}d (${shortDate})`,
    };
  }
  return {
    state: "active",
    daysRemaining: diffDays,
    label: `Expires ${shortDate}`,
  };
}

export interface InvitationTierPayloadCheck {
  package_tier: TierName;
  gallery_count: number;
  music_url?: string | null;
  music_title?: string | null;
  khqr_usd_url?: string | null;
  khqr_khr_url?: string | null;
  bank_account_usd?: string | null;
  bank_account_khr?: string | null;
}

export interface TierValidationResult {
  ok: boolean;
  errors: string[];
}

/**
 * Enforces package tier limits strictly on BOTH client and server.
 * Never silently strips disallowed fields — returns explicit error messages.
 */
export function validateInvitationTierLimits(
  payload: InvitationTierPayloadCheck
): TierValidationResult {
  const errors: string[] = [];
  const tier = normalizeTierName(payload.package_tier);
  const policy = getTierPolicy(tier);
  const galleryLimit = getGalleryLimit(tier);

  if (galleryLimit !== null && payload.gallery_count > galleryLimit) {
    errors.push(
      `${tier} package allows at most ${galleryLimit} gallery photos (received ${payload.gallery_count}). Remove extra photos or upgrade the package.`
    );
  }

  if (!policy.includesMusic) {
    if (payload.music_url?.trim()) {
      errors.push(
        "Background music is only available on Premium ($59) and VIP Custom ($119) packages. Remove the music track or upgrade."
      );
    }
    if (payload.music_title?.trim()) {
      errors.push(
        "Music title is only available on Premium ($59) and VIP Custom ($119) packages. Clear it or upgrade."
      );
    }
  }

  if (!policy.includesKhqr) {
    if (payload.khqr_usd_url?.trim() || payload.khqr_khr_url?.trim()) {
      errors.push(
        "KHQR gift cards are only available on Premium ($59) and VIP Custom ($119) packages. Remove KHQR images or upgrade."
      );
    }
    if (payload.bank_account_usd?.trim() || payload.bank_account_khr?.trim()) {
      errors.push(
        "KHQR bank account names are only available on Premium ($59) and VIP Custom ($119) packages. Clear them or upgrade."
      );
    }
  }

  return { ok: errors.length === 0, errors };
}
