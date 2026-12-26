"use server";

import { headers } from "next/headers";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { MAX_PHONE_LENGTH, MAX_WISH_LENGTH } from "@/lib/security/validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface SubmitRsvpInput {
  invitationId: string;
  guestName: string;
  status: "attending" | "declined";
  guestCount: number;
  phone?: string;
  wishMessage?: string;
  invitedGuestLabel?: string;
  /** Honeypot anti-bot field */
  website?: string;
}

export interface SubmitRsvpResult {
  ok: boolean;
  error?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getClientIp(): Promise<string> {
  try {
    const h = await headers();
    const fwd = h.get("x-forwarded-for");
    if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
    return h.get("x-real-ip")?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

export async function submitRsvpAction(
  input: SubmitRsvpInput
): Promise<SubmitRsvpResult> {
  // Honeypot silent drop
  if (input.website && input.website.trim().length > 0) {
    return { ok: true };
  }

  const invitationId = input.invitationId?.trim() ?? "";
  const guestName = input.guestName?.trim() ?? "";
  const status = input.status;
  const rawPhone = input.phone?.trim() || "";
  const rawWishMessage = input.wishMessage?.trim() || "";
  const invitedGuestLabel = input.invitedGuestLabel?.trim().slice(0, 120) || null;
  const rawCount = Number(input.guestCount);
  const guestCount =
    status === "attending"
      ? Math.min(10, Math.max(1, Number.isFinite(rawCount) ? Math.round(rawCount) : 1))
      : 0;

  if (!UUID_REGEX.test(invitationId)) {
    return {
      ok: false,
      error: "ធៀបការមិនត្រឹមត្រូវទេ។ / Invalid invitation reference.",
    };
  }

  if (!guestName || guestName.length > 100) {
    return {
      ok: false,
      error:
        "សូមបញ្ចូលឈ្មោះរបស់អ្នក (មិនលើស ១០០ តួអក្សរ)។ / Please enter your name (max 100 characters).",
    };
  }

  if (status !== "attending" && status !== "declined") {
    return {
      ok: false,
      error: "Invalid attendance selection.",
    };
  }

  if (rawPhone && rawPhone.length > MAX_PHONE_LENGTH) {
    return {
      ok: false,
      error: `លេខទូរស័ព្ទ / Telegram ត្រូវតែមិនលើស ${MAX_PHONE_LENGTH} តួអក្សរ។ / Phone/Telegram must be ${MAX_PHONE_LENGTH} characters or fewer.`,
    };
  }

  const combinedWish = [
    rawPhone ? `[Tel/TG: ${rawPhone}]` : "",
    rawWishMessage,
  ]
    .filter(Boolean)
    .join(" ");
  const wishMessage = combinedWish || null;

  if (wishMessage && wishMessage.length > MAX_WISH_LENGTH) {
    return {
      ok: false,
      error: `ពាក្យជូនពរត្រូវតែមិនលើស ${MAX_WISH_LENGTH} តួអក្សរ។ / Wishes must be ${MAX_WISH_LENGTH} characters or fewer.`,
    };
  }

  const ip = await getClientIp();
  const limit = checkRateLimit(`rsvp:ip:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error:
        "អ្នកបានផ្ញើញឹកញាប់ពេក សូមរង់ចាំបន្តិច។ / Too many submissions. Please try again in a few minutes.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        "មិនអាចភ្ជាប់ទៅប្រព័ន្ធ RSVP បានទេ។ / RSVP service is temporarily unavailable.",
    };
  }

  const { error } = await supabase.from("rsvps").insert({
    invitation_id: invitationId,
    guest_name: guestName,
    status,
    guest_count: guestCount,
    wish_message: wishMessage,
    invited_guest_label: invitedGuestLabel,
  });

  if (error) {
    console.error("[submitRsvpAction] Supabase insert error:", error);
    return {
      ok: false,
      error:
        "មិនអាចរក្សាទុកការបញ្ជាក់របស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។ / Unable to save your RSVP right now. Please try again.",
    };
  }

  return { ok: true };
}
