"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  isValidCambodianPhone,
  isValidFutureWeddingDate,
  MAX_LABEL_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  MAX_PHONE_LENGTH,
  normalizePhone,
} from "@/lib/security/validation";
import { isTemplateAllowedForPackage } from "@/lib/pricing/tiers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  formatPackagePrice,
  type PricingPackageRow,
  type TemplateRow,
} from "@/lib/supabase/types";
import { formatCoupleNames } from "@/lib/telegram/format";
import { sendAdminOrderTelegramNotification } from "@/lib/telegram/notify";

export interface SubmitQuickOrderInput {
  groomName: string;
  brideName: string;
  weddingDate: string;
  phone: string;
  venue?: string;
  ceremonyTime?: string;
  receptionTime?: string;
  guestCountEstimate?: string;
  consentAccepted?: boolean;
  selectedTemplate: string;
  selectedPackage: string;
  specialNotes?: string;
  /** Honeypot field — must stay empty for legitimate users. */
  website?: string;
}

export interface SubmitQuickOrderResult {
  ok: boolean;
  orderId?: string;
  orderRef?: string;
  packagePriceLabel?: string;
  depositLabel?: string;
  telegramNotified?: boolean;
  telegramSkipped?: boolean;
  error?: string;
}

const KHR_PER_USD = 4100;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ORDERS_PER_IP = 5;
const MAX_ORDERS_PER_PHONE = 3;

function computeAuthoritativeDeposit(pkg: PricingPackageRow): {
  fullLabel: string;
  depositLabel: string;
} {
  const numericPrice = Number(pkg.price);
  const fullLabel = formatPackagePrice(numericPrice, pkg.currency);
  const half = numericPrice / 2;
  const code = (pkg.currency || "USD").toUpperCase();

  if (code === "KHR") {
    const khrRounded = Math.round(half);
    return {
      fullLabel,
      depositLabel: `${khrRounded.toLocaleString("en-US")} ៛ (50% deposit)`,
    };
  }

  const usdFormatted = Number.isInteger(half)
    ? `$${half.toLocaleString("en-US")}`
    : `$${half.toFixed(2)}`;
  const khrApprox = `${Math.round(half * KHR_PER_USD).toLocaleString("en-US")} ៛`;
  return {
    fullLabel,
    depositLabel: `${usdFormatted} / ${khrApprox}`,
  };
}

async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || "unknown";
    }
    return h.get("x-real-ip")?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

export async function submitQuickOrderAction(
  input: SubmitQuickOrderInput
): Promise<SubmitQuickOrderResult> {
  // 1. Honeypot trap: silently succeed for bots without persisting or notifying
  if (input.website && input.website.trim().length > 0) {
    return {
      ok: true,
      orderRef: "ORD-RECEIVED",
      telegramNotified: false,
    };
  }

  const groomName = input.groomName?.trim() ?? "";
  const brideName = input.brideName?.trim() ?? "";
  const weddingDate = input.weddingDate?.trim() ?? "";
  const phone = input.phone?.trim() ?? "";
  const venue = input.venue?.trim() ?? "";
  const ceremonyTime = input.ceremonyTime?.trim() ?? "";
  const receptionTime = input.receptionTime?.trim() ?? "";
  const guestCountEstimate = input.guestCountEstimate?.trim() ?? "";
  const selectedTemplate = input.selectedTemplate?.trim() ?? "";
  const selectedPackage = input.selectedPackage?.trim() ?? "";
  const rawSpecialNotes = input.specialNotes?.trim() || "";

  if (input.consentAccepted === false) {
    return {
      ok: false,
      error:
        "សូមយល់ព្រមលើលក្ខខណ្ឌសេវាកម្ម និងគោលការណ៍ឯកជនភាព។ / Please accept the Terms & Privacy Policy to continue.",
    };
  }

  if (venue.length > MAX_LABEL_LENGTH) {
    return { ok: false, error: "Venue name is too long." };
  }

  if (
    ceremonyTime.length > 40 ||
    receptionTime.length > 40 ||
    guestCountEstimate.length > 40
  ) {
    return { ok: false, error: "Event details are too long." };
  }

  const structuredExtras = [
    venue ? `Venue: ${venue}` : "",
    ceremonyTime ? `Ceremony: ${ceremonyTime}` : "",
    receptionTime ? `Reception: ${receptionTime}` : "",
    guestCountEstimate ? `Guests: ~${guestCountEstimate}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const specialNotes =
    [structuredExtras, rawSpecialNotes].filter(Boolean).join("\n") || null;

  // 2. Required fields & max length checks
  if (!groomName || !brideName) {
    return {
      ok: false,
      error:
        "សូមបញ្ចូលឈ្មោះកូនកំលោះ និងកូនក្រមុំ។ / Please enter both the Groom and Bride names.",
    };
  }
  if (groomName.length > MAX_NAME_LENGTH || brideName.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Names must be ${MAX_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (!weddingDate || !isValidFutureWeddingDate(weddingDate)) {
    return {
      ok: false,
      error:
        "សូមជ្រើសរើសថ្ងៃរៀបការនាពេលអនាគត។ / Please select a valid future wedding date.",
    };
  }

  if (!phone || phone.length > MAX_PHONE_LENGTH || !isValidCambodianPhone(phone)) {
    return {
      ok: false,
      error:
        "សូមបញ្ចូលលេខទូរស័ព្ទកម្ពុជាឱ្យបានត្រឹមត្រូវ (ឧ. 012 345 678)។ / Please enter a valid Cambodian phone number (e.g. 012 345 678 or +855 12 345 678).",
    };
  }

  if (!selectedPackage || selectedPackage.length > MAX_LABEL_LENGTH) {
    return {
      ok: false,
      error: "សូមជ្រើសរើសកញ្ចប់តម្លៃ។ / Please choose a valid pricing package.",
    };
  }

  if (selectedTemplate.length > MAX_LABEL_LENGTH) {
    return {
      ok: false,
      error: "Invalid template selection.",
    };
  }

  if (rawSpecialNotes.length > MAX_NOTES_LENGTH) {
    return {
      ok: false,
      error: `Special notes must be ${MAX_NOTES_LENGTH} characters or fewer.`,
    };
  }

  // 3. Rate limiting (IP + phone)
  const ip = await getClientIp();
  const ipLimit = checkRateLimit(`order:ip:${ip}`, MAX_ORDERS_PER_IP, RATE_WINDOW_MS);
  if (!ipLimit.allowed) {
    return {
      ok: false,
      error:
        "អ្នកបានផ្ញើសំណើញឹកញាប់ពេក សូមរង់ចាំបន្តិច។ / Too many requests. Please wait a few minutes and try again.",
    };
  }

  const normalizedPhone = normalizePhone(phone);
  const phoneLimit = checkRateLimit(
    `order:phone:${normalizedPhone}`,
    MAX_ORDERS_PER_PHONE,
    RATE_WINDOW_MS
  );
  if (!phoneLimit.allowed) {
    return {
      ok: false,
      error:
        "លេខទូរស័ព្ទនេះបានផ្ញើសំណើរួចហើយ សូមរង់ចាំបន្តិច។ / Too many requests for this phone number. Please try again shortly.",
    };
  }

  // 4. Verify Supabase connection
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        "សេវាកម្មកំពុងរៀបចំ សូមទាក់ទងមកយើងខ្ញុំតាម Telegram។ / Ordering is temporarily unavailable. Please message us directly on Telegram.",
    };
  }

  // 5. Fetch authoritative package row from DB — never trust client-supplied prices
  const { data: pkgRows, error: pkgError } = await supabase
    .from("pricing_packages")
    .select("*")
    .order("sort_order", { ascending: true });

  if (pkgError || !pkgRows || pkgRows.length === 0) {
    console.error("[submitQuickOrderAction] Failed to load pricing_packages:", pkgError);
    return {
      ok: false,
      error:
        "មិនអាចផ្ទៀងផ្ទាត់កញ្ចប់តម្លៃបានទេ។ សូមព្យាយាមម្តងទៀត។ / Unable to verify the selected package. Please try again.",
    };
  }

  const matchedPkg = (pkgRows as PricingPackageRow[]).find(
    (p) =>
      p.id === selectedPackage ||
      p.name_en.toLowerCase() === selectedPackage.toLowerCase()
  );

  if (!matchedPkg) {
    return {
      ok: false,
      error:
        "កញ្ចប់តម្លៃដែលអ្នកជ្រើសរើសមិនត្រឹមត្រូវទេ។ / Selected package was not found. Please refresh and try again.",
    };
  }

  // 6. Verify template exists in DB (unless user explicitly defers selection)
  let canonicalTemplateTitle = "Decide later with concierge";
  if (
    selectedTemplate &&
    selectedTemplate.toLowerCase() !== "decide later with concierge" &&
    selectedTemplate.toLowerCase() !== "to be selected with concierge"
  ) {
    const { data: tplRows, error: tplError } = await supabase
      .from("templates")
      .select("id, title, slug, demo_config_json");

    if (tplError || !tplRows) {
      console.error("[submitQuickOrderAction] Failed to load templates:", tplError);
      return {
        ok: false,
        error:
          "មិនអាចផ្ទៀងផ្ទាត់គំរូធៀបការបានទេ។ សូមព្យាយាមម្តងទៀត។ / Unable to verify the selected template. Please try again.",
      };
    }

    const matchedTpl = (tplRows as Pick<TemplateRow, "id" | "title" | "slug" | "demo_config_json">[]).find(
      (t) =>
        t.id === selectedTemplate ||
        t.slug.toLowerCase() === selectedTemplate.toLowerCase() ||
        t.title.toLowerCase() === selectedTemplate.toLowerCase()
    );

    if (!matchedTpl) {
      return {
        ok: false,
        error:
          "គំរូធៀបការដែលអ្នកជ្រើសរើសមិនមានក្នុងប្រព័ន្ធទេ។ / Selected template was not found. Please refresh and try again.",
      };
    }

    // Server-side tier enforcement: prevent ordering a higher-tier template on a lower package
    const templateTier = matchedTpl.demo_config_json?.tier ?? "Premium";
    if (!isTemplateAllowedForPackage(templateTier, matchedPkg.name_en)) {
      return {
        ok: false,
        error: `គំរូ "${matchedTpl.title}" តម្រូវឱ្យប្រើកញ្ចប់ ${templateTier} ឡើងទៅ។ សូមដំឡើងកញ្ចប់តម្លៃ ឬជ្រើសរើសគំរូផ្សេង។ / "${matchedTpl.title}" requires the ${templateTier} package or higher.`,
      };
    }

    canonicalTemplateTitle = matchedTpl.title;
  }

  const authoritative = computeAuthoritativeDeposit(matchedPkg);
  const orderId = randomUUID();
  const orderRef = `ORD-${orderId.slice(0, 6).toUpperCase()}`;
  const customerName = formatCoupleNames(groomName, brideName);

  // Insert without .select() because public `anon` role has INSERT-only RLS on `orders_rsvps`
  const { error: insertError } = await supabase.from("orders_rsvps").insert({
    id: orderId,
    customer_name: customerName,
    phone,
    selected_template: canonicalTemplateTitle,
    selected_package: matchedPkg.name_en,
    wedding_date: weddingDate,
    special_notes: specialNotes,
    status: "pending",
  });

  if (insertError) {
    console.error("[submitQuickOrderAction] Supabase insert error:", insertError);
    return {
      ok: false,
      error:
        "មិនអាចរក្សាទុកការបញ្ជាទិញបានទេ។ សូមព្យាយាមម្តងទៀត ឬផ្ញើតាម Telegram។ / Unable to save your order right now. Please try again or send your details via Telegram.",
    };
  }

  // Fire automated Admin Telegram Bot notification with DB-derived pricing
  const notifyResult = await sendAdminOrderTelegramNotification({
    orderRef,
    groomName,
    brideName,
    weddingDate,
    phone,
    venue: venue || undefined,
    ceremonyTime: ceremonyTime || undefined,
    receptionTime: receptionTime || undefined,
    guestCountEstimate: guestCountEstimate || undefined,
    selectedTemplate: canonicalTemplateTitle,
    selectedPackage: matchedPkg.name_en,
    packagePriceLabel: authoritative.fullLabel,
    depositLabel: authoritative.depositLabel,
    specialNotes: rawSpecialNotes || undefined,
  });

  return {
    ok: true,
    orderId,
    orderRef,
    packagePriceLabel: authoritative.fullLabel,
    depositLabel: authoritative.depositLabel,
    telegramNotified: notifyResult.sent,
    telegramSkipped: notifyResult.skipped,
  };
}
