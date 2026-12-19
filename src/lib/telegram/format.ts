import { BRAND, BRAND_TELEGRAM_HANDLE } from "../brand";

export interface OrderSummaryPayload {
  orderRef?: string;
  groomName: string;
  brideName: string;
  weddingDate: string;
  phone: string;
  venue?: string;
  ceremonyTime?: string;
  receptionTime?: string;
  guestCountEstimate?: string;
  selectedTemplate: string;
  selectedPackage: string;
  packagePriceLabel?: string;
  depositLabel?: string;
  specialNotes?: string;
}

// Single consistent Telegram handle across the entire app
// TODO(owner): Confirm and replace BRAND_TELEGRAM_HANDLE in src/lib/brand.ts once @anhcheunh is secured.
export const DEFAULT_TELEGRAM_HANDLE = BRAND_TELEGRAM_HANDLE;

/**
 * Formats a clean, human-readable Telegram message for the customer
 * to send directly to @ROSELPO via https://t.me/roselpo?text=...
 */
export function formatCustomerTelegramSummary(
  payload: OrderSummaryPayload
): string {
  const coupleNames = formatCoupleNames(payload.groomName, payload.brideName);
  const pkgLine = payload.packagePriceLabel
    ? `${payload.selectedPackage} (${payload.packagePriceLabel})`
    : payload.selectedPackage;

  const lines: string[] = [
    `Hello ${BRAND.name}! I would like to order a digital wedding invitation.`,
    `✨ New ${BRAND.name} Order Request ✨`,
    ...(payload.orderRef ? [`🔖 Order Ref: ${payload.orderRef}`] : []),
    "",
    `💑 Groom & Bride: ${coupleNames}`,
    `📅 Wedding Date: ${payload.weddingDate || "TBD"}`,
    `📱 Phone / Telegram: ${payload.phone || "-"}`,
    `🎨 Template: ${payload.selectedTemplate || "To be selected"}`,
    `💎 Package: ${pkgLine}`,
  ];

  if (payload.venue && payload.venue.trim()) {
    lines.push(`📍 Venue: ${payload.venue.trim()}`);
  }
  if (payload.ceremonyTime || payload.receptionTime) {
    const parts = [
      payload.ceremonyTime ? `Ceremony ${payload.ceremonyTime}` : "",
      payload.receptionTime ? `Reception ${payload.receptionTime}` : "",
    ].filter(Boolean);
    if (parts.length > 0) lines.push(`⏰ Times: ${parts.join(" • ")}`);
  }
  if (payload.guestCountEstimate && payload.guestCountEstimate.trim()) {
    lines.push(`👥 Est. Guests: ${payload.guestCountEstimate.trim()}`);
  }

  if (payload.depositLabel) {
    lines.push(`💳 50% Deposit (KHQR): ${payload.depositLabel}`);
  }

  if (payload.specialNotes && payload.specialNotes.trim()) {
    lines.push("", `📝 Special Notes: ${payload.specialNotes.trim()}`);
  }

  lines.push(
    "",
    "Please let me know the next steps to customize our wedding e-invitation. Thank you!"
  );

  return lines.join("\n");
}

/**
 * Builds the one-click Telegram deep link (defaults to https://t.me/roselpo?text=...).
 */
export function buildCustomerTelegramUrl(
  payload: OrderSummaryPayload,
  telegramUsername?: string | null
): string {
  const cleanHandle = (telegramUsername || DEFAULT_TELEGRAM_HANDLE)
    .trim()
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^@/, "");
  const handle = cleanHandle || DEFAULT_TELEGRAM_HANDLE;
  const text = formatCustomerTelegramSummary(payload);
  return `https://t.me/${handle}?text=${encodeURIComponent(text)}`;
}

export function formatCoupleNames(groom: string, bride: string): string {
  const g = groom.trim();
  const b = bride.trim();
  if (g && b) return `${g} & ${b}`;
  return g || b || "Couple";
}
