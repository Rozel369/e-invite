/**
 * Deterministic wedding date formatting helpers (English & Khmer).
 * Always computes the weekday from the calendar date in UTC — never hardcode weekdays.
 */

const KHMER_WEEKDAYS = [
  "ថ្ងៃអាទិត្យ", // 0 Sunday
  "ថ្ងៃច័ន្ទ", // 1 Monday
  "ថ្ងៃអង្គារ", // 2 Tuesday
  "ថ្ងៃពុធ", // 3 Wednesday
  "ថ្ងៃព្រហស្បតិ៍", // 4 Thursday
  "ថ្ងៃសុក្រ", // 5 Friday
  "ថ្ងៃសៅរ៍", // 6 Saturday
] as const;

const KHMER_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
] as const;

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

export function toKhmerDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] ?? d);
}

/**
 * Parses `YYYY-MM-DD` (or compact `YYYYMMDD...`) strictly as UTC midnight.
 */
export function parseIsoDateParts(iso: string): {
  year: number;
  month: number;
  day: number;
  utcDate: Date;
} | null {
  const clean = iso.trim();
  let y: number;
  let m: number;
  let d: number;

  if (/^\d{4}-\d{2}-\d{2}/.test(clean)) {
    y = Number(clean.slice(0, 4));
    m = Number(clean.slice(5, 7));
    d = Number(clean.slice(8, 10));
  } else if (/^\d{8}/.test(clean)) {
    y = Number(clean.slice(0, 4));
    m = Number(clean.slice(4, 6));
    d = Number(clean.slice(6, 8));
  } else {
    return null;
  }

  const utcDate = new Date(Date.UTC(y, m - 1, d));
  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.getUTCFullYear() !== y ||
    utcDate.getUTCMonth() !== m - 1 ||
    utcDate.getUTCDate() !== d
  ) {
    return null;
  }

  return { year: y, month: m, day: d, utcDate };
}

/**
 * Example: "2027-05-08" -> "Saturday, 08 May 2027"
 */
export function formatWeddingDateEn(iso: string): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return iso;

  const weekday = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone: "UTC",
  }).format(parts.utcDate);
  const month = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    timeZone: "UTC",
  }).format(parts.utcDate);
  const day = String(parts.day).padStart(2, "0");

  return `${weekday}, ${day} ${month} ${parts.year}`;
}

/**
 * Example: "2027-05-08" -> "ថ្ងៃសៅរ៍ ទី០៨ ខែឧសភា ឆ្នាំ២០២៧"
 */
export function formatWeddingDateKh(iso: string): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return iso;

  const weekdayKh = KHMER_WEEKDAYS[parts.utcDate.getUTCDay()];
  const monthKh = KHMER_MONTHS[parts.month - 1];
  const dayKh = toKhmerDigits(String(parts.day).padStart(2, "0"));
  const yearKh = toKhmerDigits(parts.year);

  return `${weekdayKh} ទី${dayKh} ខែ${monthKh} ឆ្នាំ${yearKh}`;
}

/**
 * Compact English display without weekday: "08 May 2027"
 */
export function formatShortDateEn(iso: string): string {
  const parts = parseIsoDateParts(iso);
  if (!parts) return iso;
  const month = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    timeZone: "UTC",
  }).format(parts.utcDate);
  return `${String(parts.day).padStart(2, "0")} ${month} ${parts.year}`;
}

/**
 * Builds an ISO compact date prefix `YYYYMMDD` from `YYYY-MM-DD`.
 */
export function toCompactIsoDate(isoDate: string): string {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return "20270214";
  return `${parts.year}${String(parts.month).padStart(2, "0")}${String(
    parts.day
  ).padStart(2, "0")}`;
}

/**
 * Builds a lazy-loadable Google Maps embed URL centered on the venue query.
 */
export function buildGoogleMapsEmbedUrl(query: string, zoom = 16): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(
    query
  )}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
}

/**
 * Builds a direct Google Maps link for one-tap navigation on mobile devices.
 */
export function buildGoogleMapsDirectUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;
}
