"use client";

import { useState } from "react";
import { X, Send, Sparkles, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { submitQuickOrderAction } from "@/app/actions/orders";
import { BRAND } from "@/lib/brand";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";
import type { PricingPackageRow } from "@/lib/supabase/types";
import { formatPackagePrice } from "@/lib/supabase/types";

interface OrderInquiryModalProps {
  open: boolean;
  onClose: () => void;
  selectedPackage: PricingPackageRow | null;
  selectedTemplateTitle: string;
  telegramUsername: string;
}

export function OrderInquiryModal(props: OrderInquiryModalProps) {
  if (!props.open || !props.selectedPackage) return null;
  const key = `${props.selectedPackage.id}-${props.selectedTemplateTitle}`;
  return <OrderInquiryModalBody key={key} {...props} />;
}

function OrderInquiryModalBody({
  onClose,
  selectedPackage,
  selectedTemplateTitle,
  telegramUsername,
}: OrderInquiryModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!selectedPackage) return null;

  const packageLabel = `${selectedPackage.name_en} (${formatPackagePrice(
    selectedPackage.price,
    selectedPackage.currency
  )})`;

  const telegramMessage = `Hello ${BRAND.name}! I would like to order the ${packageLabel} package.\nTemplate: ${
    selectedTemplateTitle || "Undecided"
  }\nName: ${customerName || "Couple"}\nPhone: ${phone || "-"}\nWedding Date: ${
    weddingDate || "TBD"
  }`;

  const telegramUrl = `https://t.me/${
    telegramUsername.replace(/^@/, "") || DEFAULT_TELEGRAM_HANDLE
  }?text=${encodeURIComponent(telegramMessage)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const parts = customerName.split("&").map((s) => s.trim());
    const result = await submitQuickOrderAction({
      groomName: parts[0] || customerName,
      brideName: parts[1] || parts[0] || customerName,
      phone,
      selectedTemplate: selectedTemplateTitle || "Decide later with concierge",
      selectedPackage: selectedPackage.name_en,
      weddingDate,
    });

    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? "Unable to save order.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/70 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${selectedPackage.name_en}`}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-[30px] border border-gold/35 bg-ivory p-6 sm:p-8 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-charcoal hover:bg-cream-dark"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-gold-dark border border-gold/30">
          <Sparkles className="h-3 w-3" />
          <span>{packageLabel}</span>
        </div>

        <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal">
          Request Your {BRAND.name}
        </h3>
        <p className="font-khmer text-xs text-gold-dark mt-0.5">
          {selectedPackage.name_kh} • ទទួលបានក្នុងរយៈពេល ២៤ ម៉ោង
        </p>

        {submitted ? (
          <div className="mt-6 rounded-2xl border border-gold/30 bg-cream p-6 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-gold-dark" />
            <p className="mt-3 font-serif text-xl font-semibold text-charcoal">
              Order Request Received!
            </p>
            <p className="mt-1.5 text-xs text-muted leading-relaxed">
              Our concierge has logged your inquiry for{" "}
              <strong className="text-charcoal">{selectedPackage.name_en}</strong>.
              You can also message us directly on Telegram for faster setup.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3 text-xs font-semibold text-charcoal shadow-sm"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Continue on Telegram</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-full border border-gold/30 py-2.5 text-xs font-semibold text-muted hover:text-charcoal"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>{error}</span>
              </div>
            )}

            <div className="rounded-xl border border-gold/25 bg-cream/80 px-3.5 py-2.5 text-xs text-charcoal">
              <span className="text-muted">Template: </span>
              <strong className="font-semibold">
                {selectedTemplateTitle || "To be selected with concierge"}
              </strong>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Couple / Contact Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Sovann & Bopha"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Phone / Telegram Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+855 12 345 678"
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Wedding Date
              </label>
              <input
                type="date"
                required
                value={weddingDate}
                onChange={(e) => setWeddingDate(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
              />
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald py-3.5 text-sm font-semibold text-ivory shadow-md hover:bg-emerald-soft disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-gold-light" />
                ) : (
                  <Sparkles className="h-4 w-4 text-gold-light" />
                )}
                <span>Submit Order Request</span>
              </button>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 bg-cream py-3 text-xs font-semibold text-charcoal hover:bg-cream-dark"
              >
                <Send className="h-3.5 w-3.5 text-gold-dark" />
                <span>Or Chat Directly on Telegram</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
