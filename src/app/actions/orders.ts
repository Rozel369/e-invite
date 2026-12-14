"use server";

import { randomUUID } from "node:crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatCoupleNames } from "@/lib/telegram/format";
import { sendAdminOrderTelegramNotification } from "@/lib/telegram/notify";

export interface SubmitQuickOrderInput {
  groomName: string;
  brideName: string;
  weddingDate: string;
  phone: string;
  selectedTemplate: string;
  selectedPackage: string;
  packagePriceLabel?: string;
  depositLabel?: string;
  specialNotes?: string;
}

export interface SubmitQuickOrderResult {
  ok: boolean;
  orderId?: string;
  orderRef?: string;
  telegramNotified?: boolean;
  telegramSkipped?: boolean;
  error?: string;
}

export async function submitQuickOrderAction(
  input: SubmitQuickOrderInput
): Promise<SubmitQuickOrderResult> {
  const groomName = input.groomName?.trim() ?? "";
  const brideName = input.brideName?.trim() ?? "";
  const weddingDate = input.weddingDate?.trim() ?? "";
  const phone = input.phone?.trim() ?? "";
  const selectedTemplate =
    input.selectedTemplate?.trim() || "To be selected with concierge";
  const selectedPackage = input.selectedPackage?.trim() ?? "";
  const specialNotes = input.specialNotes?.trim() || null;

  if (!groomName && !brideName) {
    return {
      ok: false,
      error: "Please enter the Groom and Bride names.",
    };
  }

  if (!weddingDate) {
    return {
      ok: false,
      error: "Please select your wedding date.",
    };
  }

  if (!phone) {
    return {
      ok: false,
      error: "Please provide a Phone or Telegram number.",
    };
  }

  if (!selectedPackage) {
    return {
      ok: false,
      error: "Please choose a pricing package.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        "Supabase is not configured yet. Please send your order details directly via Telegram.",
    };
  }

  const orderId = randomUUID();
  const orderRef = `ORD-${orderId.slice(0, 6).toUpperCase()}`;
  const customerName = formatCoupleNames(groomName, brideName);

  // Insert without .select() because public `anon` role has INSERT-only RLS on `orders_rsvps`
  const { error } = await supabase.from("orders_rsvps").insert({
    id: orderId,
    customer_name: customerName,
    phone,
    selected_template: selectedTemplate,
    selected_package: selectedPackage,
    wedding_date: weddingDate,
    special_notes: specialNotes,
    status: "pending",
  });

  if (error) {
    console.error("[submitQuickOrderAction] Supabase insert error:", error);
    return {
      ok: false,
      error: error.message || "Unable to save your order. Please try again.",
    };
  }

  // Fire instant automated Admin Telegram Bot notification
  const notifyResult = await sendAdminOrderTelegramNotification({
    orderRef,
    groomName,
    brideName,
    weddingDate,
    phone,
    selectedTemplate,
    selectedPackage,
    packagePriceLabel: input.packagePriceLabel,
    depositLabel: input.depositLabel,
    specialNotes: specialNotes ?? undefined,
  });

  return {
    ok: true,
    orderId,
    orderRef,
    telegramNotified: notifyResult.sent,
    telegramSkipped: notifyResult.skipped,
  };
}
