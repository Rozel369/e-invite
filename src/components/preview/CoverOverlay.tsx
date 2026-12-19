"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MailOpen, Sparkles, Flower2 } from "lucide-react";
import type {
  PreviewTemplateConfig,
  SampleCouple,
} from "@/data/preview-templates";

interface CoverOverlayProps {
  template: PreviewTemplateConfig;
  couple: SampleCouple;
  isOpen: boolean;
  onOpen: () => void;
  invitedGuestName?: string | null;
}

export function CoverOverlay({
  template,
  couple,
  isOpen,
  onOpen,
  invitedGuestName,
}: CoverOverlayProps) {
  const { theme, coverStyle } = template;

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`cover-${template.slug}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, delay: 0.35 } }}
          className="absolute inset-0 z-30 overflow-hidden flex items-center justify-center"
        >
          {/* CURTAIN STYLE (Royal Khmer) */}
          {coverStyle === "curtain" && (
            <>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background:
                    "linear-gradient(135deg, #15100C 0%, #241B14 60%, #1B140E 100%)",
                  borderRight: `2px solid ${theme.accent}`,
                }}
                className="absolute inset-y-0 left-0 w-1/2 shadow-[8px_0_32px_rgba(0,0,0,0.45)]"
              />
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background:
                    "linear-gradient(225deg, #15100C 0%, #241B14 60%, #1B140E 100%)",
                  borderLeft: `2px solid ${theme.accent}`,
                }}
                className="absolute inset-y-0 right-0 w-1/2 shadow-[-8px_0_32px_rgba(0,0,0,0.45)]"
              />
            </>
          )}

          {/* ENVELOPE STYLE (Modern Minimal) */}
          {coverStyle === "envelope" && (
            <>
              <motion.div
                initial={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1] }}
                style={{ backgroundColor: "#F5F1EA" }}
                className="absolute inset-0"
              />
              {/* Top Envelope Flap */}
              <motion.div
                initial={{ rotateX: 0, opacity: 1 }}
                exit={{ rotateX: -120, opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
                style={{
                  transformOrigin: "top center",
                  background:
                    "linear-gradient(180deg, #EBE4D8 0%, #F7F3EC 100%)",
                  clipPath: "polygon(0 0, 100% 0, 50% 44%)",
                }}
                className="absolute inset-x-0 top-0 h-[55%] border-b border-charcoal/10 shadow-sm pointer-events-none"
              />
            </>
          )}

          {/* ARCH GATE STYLE (Floral Romance) */}
          {coverStyle === "arch" && (
            <>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background:
                    "linear-gradient(180deg, #FDF4F0 0%, #F4E1D9 100%)",
                  borderRight: `1px solid ${theme.border}`,
                }}
                className="absolute inset-y-0 left-0 w-1/2"
              />
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background:
                    "linear-gradient(180deg, #FDF4F0 0%, #F4E1D9 100%)",
                  borderLeft: `1px solid ${theme.border}`,
                }}
                className="absolute inset-y-0 right-0 w-1/2"
              />
            </>
          )}

          {/* Center Invitation Seal & Open Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
            transition={{ duration: 0.5 }}
            style={{
              backgroundColor: theme.isDark
                ? "rgba(26, 20, 15, 0.88)"
                : "rgba(255, 253, 250, 0.92)",
              borderColor: theme.border,
              color: theme.text,
            }}
            className="relative z-10 mx-6 w-full max-w-sm rounded-[30px] border p-7 sm:p-9 text-center backdrop-blur-md shadow-2xl"
          >
            {/* Inner Decorative Ring */}
            <div
              style={{ borderColor: theme.border }}
              className={`pointer-events-none absolute inset-3 border ${
                coverStyle === "arch"
                  ? "rounded-t-[130px] rounded-b-[22px]"
                  : "rounded-[22px]"
              }`}
            />

            <div className="relative z-10">
              <div
                style={{
                  borderColor: theme.accent,
                  backgroundColor: theme.accentSoft,
                  color: theme.accent,
                }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border"
              >
                {coverStyle === "curtain" && <Sparkles className="h-5 w-5" />}
                {coverStyle === "envelope" && <MailOpen className="h-5 w-5" />}
                {coverStyle === "arch" && <Flower2 className="h-5 w-5" />}
              </div>

              <p
                style={{ color: theme.accent }}
                className="mt-5 font-khmer-display text-xs tracking-wide"
              >
                សិរីមង្គលអាពាហ៍ពិពាហ៍
              </p>
              <p
                style={{ color: theme.muted }}
                className="mt-1 text-[10px] uppercase tracking-[0.28em]"
              >
                The Wedding Celebration Of
              </p>

              <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium tracking-wide">
                {couple.groomEn} &amp; {couple.brideEn}
              </h2>
              <p
                style={{ color: theme.accent }}
                className="mt-1 font-khmer text-sm font-medium"
              >
                {couple.groomKh} &amp; {couple.brideKh}
              </p>

              <div
                style={{ backgroundColor: theme.border }}
                className="mx-auto my-5 h-px w-20"
              />

              <p
                style={{ color: theme.muted }}
                className="text-xs leading-relaxed"
              >
                {invitedGuestName ? (
                  <>
                    <span className="block font-khmer text-xs font-medium" style={{ color: theme.accent }}>
                      សូមគោរពអញ្ជើញ
                    </span>
                    <span className="block mt-1 font-serif text-base font-semibold" style={{ color: theme.text }}>
                      {invitedGuestName}
                    </span>
                  </>
                ) : (
                  <>
                    Dear Esteemed Guest
                    <span className="block font-khmer text-[11px] mt-0.5">
                      សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស
                    </span>
                  </>
                )}
              </p>

              <p className="mt-3 text-xs font-semibold tracking-wider uppercase">
                {couple.dateDisplay}
              </p>

              <button
                type="button"
                onClick={onOpen}
                style={{
                  backgroundColor: theme.buttonBg,
                  color: theme.buttonText,
                }}
                className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-3.5 text-xs font-semibold whitespace-nowrap shadow-lg transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <MailOpen className="h-4 w-4" />
                <span>Open Invitation • បើកធៀបការ</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
