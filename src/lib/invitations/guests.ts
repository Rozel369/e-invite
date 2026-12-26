import { sanitizeGuestNameParam } from "../security/validation.ts";

const HEADER_WORDS = new Set([
  "name",
  "guest",
  "guest name",
  "guest_name",
  "fullname",
  "full name",
  "ឈ្មោះ",
  "ឈ្មោះភ្ញៀវ",
]);

function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/""/g, '"').trim();
  }
  return trimmed;
}

/**
 * Parses pasted lines, CSV, or TSV guest lists (minimum one name per line).
 * Extracts the first column when comma/tab-separated, skips obvious header rows,
 * strips control characters, caps length, and removes exact duplicates.
 */
export function parseGuestListText(rawText: string): string[] {
  const lines = rawText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/);

  const seen = new Set<string>();
  const names: string[] = [];

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i]?.trim() ?? "";
    if (!rawLine) continue;

    // Extract first CSV/TSV cell safely
    let firstCell = rawLine;
    if (rawLine.startsWith('"')) {
      const endQuote = rawLine.indexOf('"', 1);
      firstCell = endQuote > 0 ? rawLine.slice(1, endQuote) : rawLine.slice(1);
    } else if (rawLine.includes("\t")) {
      firstCell = rawLine.split("\t")[0] ?? "";
    } else if (rawLine.includes(",")) {
      firstCell = rawLine.split(",")[0] ?? "";
    }

    const cleaned = sanitizeGuestNameParam(stripOuterQuotes(firstCell));
    if (!cleaned) continue;

    if (i === 0 && HEADER_WORDS.has(cleaned.toLowerCase())) {
      continue;
    }

    const dedupeKey = cleaned.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    names.push(cleaned);
  }

  return names;
}

export function buildPersonalizedInviteUrl(
  origin: string,
  slug: string,
  guestName?: string | null
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const cleanGuest = sanitizeGuestNameParam(guestName);
  const base = `${cleanOrigin}/i/${encodeURIComponent(slug)}`;
  if (!cleanGuest) return base;
  return `${base}?to=${encodeURIComponent(cleanGuest)}`;
}

/**
 * Generates bilingual Telegram share text ready to paste to an individual guest.
 */
export function buildTelegramGuestShareText(params: {
  guestName: string;
  coupleEn: string;
  coupleKh?: string;
  eventDate: string;
  inviteUrl: string;
}): string {
  const khCouple = params.coupleKh?.trim() ? ` (${params.coupleKh.trim()})` : "";
  return [
    `សូមគោរពអញ្ជើញ ${params.guestName}`,
    `ចូលរួមក្នុងពិធីសិរីមង្គលអាពាហ៍ពិពាហ៍របស់ ${params.coupleEn}${khCouple}`,
    `ថ្ងៃទី ${params.eventDate}`,
    ``,
    `សូមចុចតំណភ្ជាប់ខាងក្រោមដើម្បីបើកធៀបការ៖`,
    params.inviteUrl,
  ].join("\n");
}
