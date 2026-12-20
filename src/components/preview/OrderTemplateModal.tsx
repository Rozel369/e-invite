"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Sparkles, Check, Loader2, CheckCircle2 } from "lucide-react";
import type {
  PreviewTemplateConfig,
  SampleCouple,
} from "@/data/preview-templates";
import { submitQuickOrderAction } from "@/app/actions/orders";
import { BRAND } from "@/lib/brand";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";

interface OrderTemplateModalProps {
  open: boolean;
  onClose: () => void;
  template: PreviewTemplateConfig;
  couple: SampleCouple;
}

const PACKAGES = [
  { id: "Basic", price: "$29", note: "Essential digital invite" },
  { id: "Premium", price: "$59", note: "Most Popular • Music & KHQR" },
  { id: "VIP Custom", price: "$119", note: "Custom domain & concierge" },
] as const;

export function OrderTemplateModal({
  open,
  onClose,
  template,
  couple,
}: OrderTemplateModalProps) {
  const [selectedPackage, setSelectedPackage] = useState<string>(template.tier);
  const [coupleNames, setCoupleNames] = useState(
    `${couple.groomEn} & ${couple.brideEn}`
  );
  const [phone, setPhone] = useState("");
  const [weddingDate, setWeddingDate] = useState(couple.dateDisplay);
  const [submitting, setSubmitting] = useState(false);
  const [savedOrder, setSavedOrder] = useState(false);

  const telegramMessage = `Hello ${BRAND.name}! I would like to order the "${template.name}" (${template.khmerName}) template with the ${selectedPackage} package.\nCouple: ${coupleNames}\nPhone: ${phone || "-"}\nWedding Date: ${weddingDate}`;
  const telegramHref = `https://t.me/${DEFAULT_TELEGRAM_HANDLE}?text=${encodeURIComponent(
    telegramMessage
  )}`;

  const handleSaveOrder = async () => {
    if (!coupleNames.trim() || !phone.trim()) return;
    setSubmitting(true);
    const res = await submitQuickOrderAction({
      groomName: coupleNames.split("&")[0]?.trim() || coupleNames,
      brideName: coupleNames.split("&")[1]?.trim() || coupleNames,
      phone,
      selectedTemplate: template.name,
      selectedPackage,
      weddingDate,
    });
    setSubmitting(false);
    if (res.ok) {
      setSavedOrder(true);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-dark/70 backdrop-blur-md p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${template.name} template`}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[30px] border border-gold/35 bg-ivory p-6 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order modal"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream text-charcoal hover:bg-cream-dark transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-gold-dark border border-gold/30">
              <Sparkles className="h-3 w-3" />
              <span>Template Selected</span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal">
              Use {template.name}
            </h3>
            <p className="font-khmer text-xs text-gold-dark mt-0.5">
              {template.khmerName} • Ready within 24 hours
            </p>

            <div className="mt-5 space-y-4">
              {/* Package Selection */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">
                  Choose Package
                </label>
                <div className="space-y-2">
                  {PACKAGES.map((pkg) => {
                    const active = selectedPackage === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPackage(pkg.id)}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${
                          active
                            ? "border-gold bg-emerald text-ivory shadow-sm"
                            : "border-gold/25 bg-cream text-charcoal hover:border-gold/55"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full ${
                              active
                                ? "bg-gold text-charcoal"
                                : "border border-gold/40"
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                          <div>
                            <p className="text-sm font-semibold leading-tight">
                              {pkg.id}
                            </p>
                            <p
                              className={`text-[11px] ${
                                active ? "text-ivory/70" : "text-muted"
                              }`}
                            >
                              {pkg.note}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-serif text-lg font-semibold ${
                            active ? "text-gold-light" : "text-charcoal"
                          }`}
                        >
                          {pkg.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Couple Names */}
              <div>
                <label
                  htmlFor="order-couple"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Couple Names (Optional)
                </label>
                <input
                  id="order-couple"
                  type="text"
                  value={coupleNames}
                  onChange={(e) => setCoupleNames(e.target.value)}
                  className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Phone / Telegram Number
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+855 12 345 678"
                  className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </div>

              {/* Wedding Date */}
              <div>
                <label
                  htmlFor="order-date"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-1.5"
                >
                  Wedding Date
                </label>
                <input
                  id="order-date"
                  type="text"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {savedOrder && (
              <p className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Order logged! Our concierge will contact you soon.</span>
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleSaveOrder}
                disabled={submitting || !phone.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald py-3 text-sm font-semibold text-ivory shadow-sm hover:bg-emerald-soft disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin text-gold" />
                ) : (
                  <Sparkles className="h-4 w-4 text-gold" />
                )}
                <span>Submit Order Request</span>
              </button>

              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3.5 text-sm font-semibold text-charcoal shadow-md transition-transform hover:-translate-y-0.5"
              >
                <Send className="h-4 w-4" />
                <span>Order via Telegram</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
