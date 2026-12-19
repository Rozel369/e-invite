import { BRAND } from "../brand";
import { formatCoupleNames, type OrderSummaryPayload } from "./format";

export interface TelegramNotifyResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatAdminTelegramHtml(payload: OrderSummaryPayload): string {
  const couple = formatCoupleNames(payload.groomName, payload.brideName);
  const pkgLine = payload.packagePriceLabel
    ? `${payload.selectedPackage} (${payload.packagePriceLabel})`
    : payload.selectedPackage;

  const timestamp = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Phnom_Penh",
  }).format(new Date());

  const lines: string[] = [
    `💍 <b>New ${BRAND.name} Order Received!</b>`,
    ...(payload.orderRef
      ? [`🔖 <b>Ref:</b> <code>${escapeHtml(payload.orderRef)}</code>`]
      : []),
    "",
    `💑 <b>Couple:</b> ${escapeHtml(couple)}`,
    `📅 <b>Wedding Date:</b> ${escapeHtml(payload.weddingDate || "TBD")}`,
    `📱 <b>Phone / Telegram:</b> <code>${escapeHtml(payload.phone)}</code>`,
    `🎨 <b>Template:</b> ${escapeHtml(payload.selectedTemplate)}`,
    `💎 <b>Package:</b> ${escapeHtml(pkgLine)}`,
  ];

  if (payload.depositLabel) {
    lines.push(`💳 <b>50% Deposit:</b> ${escapeHtml(payload.depositLabel)}`);
  }

  if (payload.specialNotes && payload.specialNotes.trim()) {
    lines.push(
      `📝 <b>Special Notes:</b> ${escapeHtml(payload.specialNotes.trim())}`
    );
  }

  lines.push("", `🕒 <i>${escapeHtml(timestamp)} (ICT)</i>`);

  return lines.join("\n");
}

/**
 * Sends an instant automated notification message to the Admin's Telegram Bot.
 * Requires server-side env vars: TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID.
 */
export async function sendAdminOrderTelegramNotification(
  payload: OrderSummaryPayload
): Promise<TelegramNotifyResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return {
      sent: false,
      skipped: true,
      error: "TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID is not configured.",
    };
  }

  const text = formatAdminTelegramHtml(payload);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      console.error(
        "[Telegram Bot Notify] Failed:",
        response.status,
        errorBody
      );
      return {
        sent: false,
        error: `Telegram API returned HTTP ${response.status}`,
      };
    }

    return { sent: true };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown network error";
    console.error("[Telegram Bot Notify] Network error:", message);
    return {
      sent: false,
      error: message,
    };
  }
}
