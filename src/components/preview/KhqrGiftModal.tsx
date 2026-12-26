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
  /** When true, constrains modal strictly inside the preview phone frame (absolute vs fixed). */
  contained?: boolean;
  isKh?: boolean;
}

export function KhqrGiftModal({
  open,
  onClose,
  couple,
  khqrUsdUrl = null,
  khqrKhrUrl = null,
  isDemo = true,
  contained = false,
  isKh = true,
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
          className={`${
            contained ? "absolute" : "fixed"
          } inset-0 z-50 flex items-center justify-center bg-emerald-dark/72 backdrop-blur-sm p-3 overflow-y-auto`}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="KHQR Wedding Gift"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full overflow-hidden rounded-[24px] bg-ivory border border-gold/40 shadow-2xl my-auto ${
              contained ? "max-w-[330px]" : "max-w-sm"
            }`}
          >
            {/* Authentic KHQR Red Header */}
            <div className="relative bg-[#C8102E] px-4 py-3 text-white flex items-center justify-between">
              <div>
                <span className="text-sm font-bold tracking-[0.22em]">
                  KHQR
                </span>
                <p className="font-khmer text-[11px] text-white/90">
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

            <div className="p-4 sm:p-5 text-center">
              {/* Currency Switcher */}
              <div className="inline-flex rounded-full bg-cream-dark p-1 border border-gold/25">
                {(["USD", "KHR"] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      currency === curr
                        ? "bg-emerald text-gold-light shadow-xs"
                        : "text-muted hover:text-emerald"
                    }`}
                  >
                    {curr === "USD" ? "USD ($)" : "KHR (៛)"}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <p className="font-serif text-lg font-semibold text-charcoal">
                  {`${couple.groomEn} & ${couple.brideEn}`}
                </p>
                <p className="font-khmer text-xs text-bronze font-medium">
                  {`${couple.groomKh} & ${couple.brideKh}  •  Bakong KHQR`}
                </p>
              </div>

              {/* Real couple KHQR image OR clearly labelled non-scannable demo placeholder */}
              {activeQrUrl && !isDemo ? (
                <div className="mx-auto mt-3 max-w-[190px] overflow-hidden rounded-2xl border-2 border-emerald/15 bg-white p-2 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeQrUrl}
                    alt={`${couple.groomEn} & ${couple.brideEn} KHQR (${currency})`}
                    className="w-full h-auto rounded-xl object-contain"
                  />
                </div>
              ) : (
                <div className="mx-auto mt-3 w-40 h-40 rounded-2xl border-2 border-dashed border-[#C8102E]/45 bg-white p-3 shadow-inner relative flex items-center justify-center">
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
              {accountNumber && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-cream border border-gold/25 px-3 py-2">
                  <div className="text-left min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      {isDemo ? `Demo Account (${currency})` : `Account (${currency})`}
                    </p>
                    <p className="text-xs font-semibold text-charcoal tabular-nums truncate">
                      {accountNumber}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-semibold text-ivory hover:bg-emerald-soft transition-colors"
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
              )}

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

              <p className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-muted">
                <Heart className="h-3 w-3 text-bronze fill-gold/40 shrink-0" />
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh
                    ? "សូមអរគុណចំពោះទឹកចិត្តជូនពរ"
                    : "Thank you for your generous blessing"}
                </span>
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
