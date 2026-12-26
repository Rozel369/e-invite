/**
 * Shared server/client validation helpers for Cambodian wedding orders & RSVPs.
 */

export const MAX_NAME_LENGTH = 80;
export const MAX_PHONE_LENGTH = 24;
export const MAX_NOTES_LENGTH = 600;
export const MAX_WISH_LENGTH = 500;
export const MAX_LABEL_LENGTH = 120;
export const MAX_GUEST_NAME_PARAM_LENGTH = 80;

/**
 * Sanitizes a `?to=` guest name query parameter or live preview input.
 * Strips ASCII control chars, collapses whitespace, and caps length.
 * Safe for rendering directly as React text nodes (never HTML).
 */
export function sanitizeGuestNameParam(
  raw: string | null | undefined
): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_GUEST_NAME_PARAM_LENGTH);
  return cleaned.length > 0 ? cleaned : null;
}

const CAMBODIA_PHONE_REGEX = /^(?:\+?855|0)[1-9]\d{7,8}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, "");
}

export function isValidCambodianPhone(raw: string): boolean {
  const cleaned = normalizePhone(raw.trim());
  return CAMBODIA_PHONE_REGEX.test(cleaned);
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Cambodia time (Asia/Phnom_Penh).
 */
export function getTodayPhnomPenhIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Validates that `dateStr` is a real YYYY-MM-DD calendar date strictly in the future
 * (relative to today in Asia/Phnom_Penh).
 */
export function isValidFutureWeddingDate(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!ISO_DATE_REGEX.test(trimmed)) return false;

  const [yStr, mStr, dStr] = trimmed.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;

  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    return false;
  }

  const todayKh = getTodayPhnomPenhIso();
  return trimmed > todayKh;
}

export function sanitizeRedirectPath(
  next: string | null | undefined,
  fallback = "/admin"
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  return trimmed;
}
