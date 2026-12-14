import { NextResponse } from "next/server";
import { sendAdminOrderTelegramNotification } from "@/lib/telegram/notify";

interface NotifyRequestBody {
  orderRef?: string;
  groomName?: string;
  brideName?: string;
  customerName?: string;
  weddingDate?: string;
  phone?: string;
  selectedTemplate?: string;
  selectedPackage?: string;
  packagePriceLabel?: string;
  depositLabel?: string;
  specialNotes?: string;
}

export async function POST(request: Request) {
  let body: NotifyRequestBody;
  try {
    body = (await request.json()) as NotifyRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const phone = body.phone?.trim() ?? "";
  const selectedPackage = body.selectedPackage?.trim() ?? "";
  const groomName =
    body.groomName?.trim() || body.customerName?.trim() || "";
  const brideName = body.brideName?.trim() ?? "";

  if (!groomName || !phone || !selectedPackage) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Missing required fields: groomName (or customerName), phone, and selectedPackage.",
      },
      { status: 400 }
    );
  }

  const result = await sendAdminOrderTelegramNotification({
    orderRef: body.orderRef?.trim(),
    groomName,
    brideName,
    weddingDate: body.weddingDate?.trim() || "TBD",
    phone,
    selectedTemplate: body.selectedTemplate?.trim() || "Custom Selection",
    selectedPackage,
    packagePriceLabel: body.packagePriceLabel?.trim(),
    depositLabel: body.depositLabel?.trim(),
    specialNotes: body.specialNotes?.trim(),
  });

  if (!result.sent && !result.skipped) {
    return NextResponse.json(
      {
        ok: false,
        sent: false,
        error: result.error ?? "Failed to send Telegram notification.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    sent: result.sent,
    skipped: Boolean(result.skipped),
  });
}
