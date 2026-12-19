"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, Download, Heart } from "lucide-react";
import type { SampleCouple } from "@/data/preview-templates";

interface KhqrGiftModalProps {
  open: boolean;
  onClose: () => void;
  couple: SampleCouple;
  khqrUsdUrl?: string | null;
  khqrKhrUrl?: string | null;
  isDemo?: boolean;
}

export function KhqrGiftModal({
  open,
  onClose,
  couple,
  khqrUsdUrl = null,
  khqrKhrUrl = null,
  isDemo = true,
}: KhqrGiftModalProps) {
  const [currency, setCurrency] = useState<"USD" | "KHR">("USD");
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const accountNumber =
    currency === "USD" ? couple.bankAccountUsd : couple.bankAccountKhr;
  const activeQrUrl = currency === "USD" ? khqrUsdUrl : khqrKhrUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ""));
    } catch {
      // Fallback for non-HTTPS clipboard contexts
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveMock = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 backdrop-blur-md p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="KHQR Wedding Gift"
            initial={{ opacity: 0, scale: 0.93, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 16 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm overflow-hidden rounded-[28px] bg-ivory border border-gold/35 shadow-2xl"
          >
            {/* Authentic KHQR Red Header */}
            <div className="relative bg-[#C8102E] px-6 py-4 text-white flex items-center justify-between">
              <div>
                <span className="text-sm font-bold tracking-[0.22em]">
                  KHQR
                </span>
                <p className="font-khmer text-[11px] text-white/85">
                  ចំណងដៃសិរីមង្គល • Blessing Gift
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close KHQR Gift modal"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 text-center">
              {/* Currency Switcher */}
              <div className="inline-flex rounded-full bg-cream-dark p-1 border border-gold/25">
                {(["USD", "KHR"] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      currency === curr
                        ? "bg-charcoal text-gold-light shadow-xs"
                        : "text-muted hover:text-charcoal"
                    }`}
                  >
                    {curr === "USD" ? "USD ($)" : "KHR (៛)"}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <p className="font-serif text-lg font-semibold text-charcoal">
                  {couple.groomEn} &amp; {couple.brideEn}
                </p>
                <p className="font-khmer text-xs text-gold-dark">
                  {couple.groomKh} &amp; {couple.brideKh} • ABA / Bakong
                </p>
              </div>

              {/* Real couple KHQR image OR clearly labelled non-scannable demo placeholder */}
              {activeQrUrl && !isDemo ? (
                <div className="mx-auto mt-4 max-w-[220px] overflow-hidden rounded-2xl border-2 border-charcoal/10 bg-white p-2.5 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeQrUrl}
                    alt={`${couple.groomEn} & ${couple.brideEn} KHQR (${currency})`}
                    className="w-full h-auto rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="mx-auto mt-4 w-48 h-48 rounded-2xl border-2 border-dashed border-[#C8102E]/45 bg-white p-3.5 shadow-inner relative flex items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full text-charcoal/25"
                    aria-label="Demo KHQR placeholder — not scannable"
                  >
                    {/* Finder Patterns */}
                    <rect x="4" y="4" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="10" width="12" height="12" rx="1.5" fill="currentColor" />
                    <rect x="72" y="4" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="78" y="10" width="12" height="12" rx="1.5" fill="currentColor" />
                    <rect x="4" y="72" width="24" height="24" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="78" width="12" height="12" rx="1.5" fill="currentColor" />
                    {/* Data Modules */}
                    <rect x="36" y="6" width="6" height="6" fill="currentColor" />
                    <rect x="46" y="6" width="6" height="6" fill="currentColor" />
                    <rect x="58" y="6" width="6" height="6" fill="currentColor" />
                    <rect x="36" y="16" width="6" height="6" fill="currentColor" />
                    <rect x="52" y="16" width="12" height="6" fill="currentColor" />
                    <rect x="6" y="36" width="6" height="12" fill="currentColor" />
                    <rect x="18" y="36" width="10" height="6" fill="currentColor" />
                    <rect x="16" y="48" width="6" height="12" fill="currentColor" />
                    <rect x="6" y="58" width="6" height="6" fill="currentColor" />
                    <rect x="72" y="36" width="12" height="6" fill="currentColor" />
                    <rect x="88" y="36" width="8" height="12" fill="currentColor" />
                    <rect x="72" y="52" width="6" height="12" fill="currentColor" />
                    <rect x="84" y="56" width="12" height="6" fill="currentColor" />
                    <rect x="36" y="72" width="6" height="12" fill="currentColor" />
                    <rect x="48" y="76" width="12" height="6" fill="currentColor" />
                    <rect x="66" y="72" width="8" height="8" fill="currentColor" />
                    <rect x="82" y="72" width="14" height="6" fill="currentColor" />
                    <rect x="42" y="88" width="18" height="6" fill="currentColor" />
                    <rect x="68" y="86" width="8" height="8" fill="currentColor" />
                    <rect x="84" y="84" width="12" height="10" fill="currentColor" />
                  </svg>
                  {/* Demo Watermark Overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-2 pointer-events-none">
                    <span className="rounded-lg bg-[#C8102E] px-2.5 py-1.5 text-[10px] font-khmer font-bold text-white shadow-md leading-snug text-center">
                      គំរូ / DEMO — ស្កេនមិនបាន
                    </span>
                    <span className="mt-1.5 rounded bg-ivory/95 px-2 py-0.5 text-[9px] font-semibold text-charcoal border border-gold/40">
                      Sample Only • Not Scannable
                    </span>
                  </div>
                </div>
              )}

              {/* Account Number + Copy */}
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream border border-gold/25 px-4 py-2.5">
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    ABA Account ({currency})
                  </p>
                  <p className="text-sm font-semibold text-charcoal tabular-nums">
                    {accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-3 py-1.5 text-[11px] font-semibold text-ivory hover:bg-charcoal-soft transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-gold-light" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-gold-light" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {activeQrUrl && !isDemo ? (
                <a
                  href={activeQrUrl}
                  download={`khqr-${currency.toLowerCase()}.png`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3 text-xs font-semibold text-charcoal shadow-sm hover:brightness-105 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Open / Save KHQR • រក្សាទុក KHQR</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveMock}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3 text-xs font-semibold text-charcoal shadow-sm hover:brightness-105 transition-all"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {savedToast
                      ? "Demo Preview Only (No Real QR)"
                      : "Save KHQR Card (គំរូ / Demo)"}
                  </span>
                </button>
              )}

              <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted">
                <Heart className="h-3 w-3 text-gold-dark fill-gold/40" />
                <span>Thank you for your generous blessing</span>
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
