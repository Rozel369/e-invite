import * as momentkh from "@thyrith/momentkh";
import { parseIsoDateParts } from "@/lib/date/format";

/**
 * Converts an ISO date (`YYYY-MM-DD`) into the traditional Khmer lunar date
 * (Chhankitek) using `@thyrith/momentkh`.
 * Always returns an editable suggestion — owner can override in the UI.
 */
export function suggestKhmerLunarDate(isoDate: string): string | null {
  const parts = parseIsoDateParts(isoDate);
  if (!parts) return null;
  try {
    const khmer = momentkh.fromGregorian(parts.year, parts.month, parts.day);
    return momentkh.format(khmer);
  } catch {
    return null;
  }
}
