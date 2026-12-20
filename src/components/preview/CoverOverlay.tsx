"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MailOpen, Sparkles, Flower2, Crown } from "lucide-react";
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
  isDemo?: boolean;
}

// Gentle deterministic foil/petal particles for VIP Custom cover (reduced-motion safe)
const VIP_PETALS = [
  { left: "10%", size: 7, dur: "9.5s", delay: "0s" },
  { left: "26%", size: 5, dur: "11s", delay: "-3s" },
  { left: "44%", size: 8, dur: "10.2s", delay: "-5.5s" },
  { left: "64%", size: 6, dur: "12s", delay: "-1.5s" },
  { left: "80%", size: 7, dur: "9s", delay: "-4s" },
  { left: "91%", size: 5, dur: "11.5s", delay: "-6.5s" },
];

/** Bespoke SVG crest monogram rendered exclusively on VIP Custom covers */
function VipBespokeCrest({
  monogram,
  accentColor,
  surfaceColor,
}: {
  monogram: string;
  accentColor: string;
  surfaceColor: string;
}) {
  return (
    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Outer Scalloped Gold Halo */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          opacity="0.7"
        />
        {/* Inner Shield Ring */}
        <circle
          cx="60"
          cy="60"
          r="44"
          fill={surfaceColor}
          stroke={accentColor}
          strokeWidth="1.6"
        />
        {/* Diamond Crest Points */}
        <path
          d="M60 4 L64 11 L60 16 L56 11 Z"
          fill={accentColor}
        />
        <path
          d="M60 104 L64 111 L60 116 L56 109 Z"
          fill={accentColor}
        />
        {/* Left & Right Laurel Arcs */}
        <path
          d="M22 80 C12 65, 13 44, 26 30"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M98 80 C108 65, 107 44, 94 30"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="58" r="2.2" fill={accentColor} />
        <circle cx="18" cy="45" r="2" fill={accentColor} />
        <circle cx="21" cy="70" r="2" fill={accentColor} />
        <circle cx="104" cy="58" r="2.2" fill={accentColor} />
        <circle cx="102" cy="45" r="2" fill={accentColor} />
        <circle cx="99" cy="70" r="2" fill={accentColor} />
      </svg>
      <div className="relative z-10 flex flex-col items-center leading-none">
        <Crown style={{ color: accentColor }} className="h-3.5 w-3.5 mb-1" />
        <span
          style={{ color: accentColor }}
          className="font-serif text-lg font-semibold italic tracking-wide"
        >
          {monogram}
        </span>
      </div>
    </div>
  );
}

export function CoverOverlay({
  template,
  couple,
  isOpen,
  onOpen,
  invitedGuestName,
  isDemo = true,
}: CoverOverlayProps) {
  const { theme, coverStyle } = template;
  const isVip = template.tier === "VIP Custom";

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key={`cover-${template.slug}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, delay: 0.35 } }}
          className="absolute inset-0 z-30 overflow-hidden flex items-center justify-center"
        >
          {/* CURTAIN STYLE (Royal Khmer / Imperial) */}
          {coverStyle === "curtain" && (
            <>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background: isVip
                    ? "linear-gradient(135deg, #120E0A 0%, #241C13 55%, #16120D 100%)"
                    : "linear-gradient(135deg, #15100C 0%, #241B14 60%, #1B140E 100%)",
                  borderRight: `2px solid ${theme.accent}`,
                }}
                className="absolute inset-y-0 left-0 w-1/2 shadow-[8px_0_32px_rgba(0,0,0,0.45)]"
              />
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background: isVip
                    ? "linear-gradient(225deg, #120E0A 0%, #241C13 55%, #16120D 100%)"
                    : "linear-gradient(225deg, #15100C 0%, #241B14 60%, #1B140E 100%)",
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

          {/* ARCH GATE STYLE (Floral Romance — seamless symmetrical backdrop) */}
          {coverStyle === "arch" && (
            <>
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background: isVip
                    ? "radial-gradient(circle at 100% 30%, #FDF8F0 0%, #F2E4D1 55%, #E3CCA9 100%)"
                    : "radial-gradient(circle at 100% 30%, #FFF7F4 0%, #F6E4DC 55%, #ECD2C7 100%)",
                  borderRight: `1px solid ${theme.accent}`,
                }}
                className="absolute inset-y-0 left-0 w-1/2 shadow-[8px_0_28px_rgba(127,98,36,0.12)]"
              />
              <motion.div
                initial={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                style={{
                  background: isVip
                    ? "radial-gradient(circle at 0% 30%, #FDF8F0 0%, #F2E4D1 55%, #E3CCA9 100%)"
                    : "radial-gradient(circle at 0% 30%, #FFF7F4 0%, #F6E4DC 55%, #ECD2C7 100%)",
                  borderLeft: `1px solid ${theme.accent}`,
                }}
                className="absolute inset-y-0 right-0 w-1/2 shadow-[-8px_0_28px_rgba(127,98,36,0.12)]"
              />
            </>
          )}

          {/* VIP-Only Animated Foil / Petal Drift Layer */}
          {isVip && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
            >
              {VIP_PETALS.map((p, idx) => (
                <span
                  key={idx}
                  style={
                    {
                      left: p.left,
                      top: "-6%",
                      width: `${p.size}px`,
                      height: `${p.size * 1.45}px`,
                      backgroundColor: theme.isDark ? "#E6C77E" : "#C8A35C",
                      "--drift-duration": p.dur,
                      "--drift-delay": p.delay,
                    } as React.CSSProperties
                  }
                  className="animate-petal-drift absolute rounded-full opacity-0 blur-[0.3px]"
                />
              ))}
            </div>
          )}

          {/* Uniform Demo badge on preview cover */}
          {isDemo && (
            <span className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1 rounded-full bg-emerald/90 px-2.5 py-1 text-[10px] font-khmer font-medium text-gold-light border border-gold/40 shadow-xs">
              <Sparkles className="h-2.5 w-2.5" />
              <span>រូបភាពគំរូ / Demo</span>
            </span>
          )}

          {/* Center Invitation Seal & Open Button — VIP gets bespoke full-gilded layout */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
            transition={{ duration: 0.5 }}
            style={{
              backgroundColor: theme.isDark ? "#1A140F" : "#FFFDF8",
              borderColor: isVip ? theme.accent : theme.border,
              color: theme.text,
            }}
            className={`relative z-10 mx-5 w-full max-w-sm p-6 sm:p-8 text-center backdrop-blur-md shadow-2xl ${
              isVip
                ? "vip-shimmer-card rounded-[32px] border-2 ring-4 ring-gold/25"
                : "rounded-[28px] border"
            }`}
          >
            {/* Inner Decorative Ring */}
            <div
              style={{ borderColor: theme.border }}
              className={`pointer-events-none absolute inset-3 border ${
                coverStyle === "arch"
                  ? "rounded-t-[130px] rounded-b-[22px]"
                  : "rounded-[20px]"
              }`}
            />
            {isVip && (
              <>
                <div
                  style={{ borderColor: theme.accent }}
                  className={`pointer-events-none absolute inset-4.5 border border-dashed opacity-65 ${
                    coverStyle === "arch"
                      ? "rounded-t-[122px] rounded-b-[16px]"
                      : "rounded-[14px]"
                  }`}
                />
                <span
                  style={{ backgroundColor: theme.accent }}
                  className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 rotate-45"
                />
                <span
                  style={{ backgroundColor: theme.accent }}
                  className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 rotate-45"
                />
                <span
                  style={{ backgroundColor: theme.accent }}
                  className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 rotate-45"
                />
                <span
                  style={{ backgroundColor: theme.accent }}
                  className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 rotate-45"
                />
              </>
            )}

            <div className="relative z-10">
              {isVip ? (
                <>
                  <div
                    style={{
                      borderColor: theme.accent,
                      backgroundColor: theme.accentSoft,
                      color: theme.accent,
                    }}
                    className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
                  >
                    <Crown className="h-3 w-3" />
                    <span>VIP Custom Crest Edition</span>
                  </div>
                  <VipBespokeCrest
                    monogram={couple.monogram}
                    accentColor={theme.accent}
                    surfaceColor={theme.isDark ? "#261E15" : "#FFF8EC"}
                  />
                </>
              ) : (
                <div
                  style={{
                    borderColor: theme.accent,
                    backgroundColor: theme.accentSoft,
                    color: theme.accent,
                  }}
                  className="mx-auto flex h-13 w-13 items-center justify-center rounded-full border"
                >
                  {coverStyle === "curtain" && <Sparkles className="h-5 w-5" />}
                  {coverStyle === "envelope" && <MailOpen className="h-5 w-5" />}
                  {coverStyle === "arch" && <Flower2 className="h-5 w-5" />}
                </div>
              )}

              <p
                style={{ color: theme.accent }}
                className="mt-4 font-khmer-display text-xs sm:text-[13px] font-normal tracking-wide"
              >
                សិរីមង្គលអាពាហ៍ពិពាហ៍
              </p>
              <p
                style={{ color: theme.muted }}
                className="mt-1 text-xs uppercase tracking-[0.2em] font-medium"
              >
                The Wedding Of
              </p>

              <h2 className="mt-3.5 font-serif text-3xl sm:text-[2.15rem] font-medium tracking-wide leading-tight">
                {`${couple.groomEn} & ${couple.brideEn}`}
              </h2>
              <p
                style={{ color: theme.accent }}
                className="mt-1 font-khmer text-sm font-semibold"
              >
                {`${couple.groomKh} & ${couple.brideKh}`}
              </p>

              <div
                style={{ backgroundColor: theme.border }}
                className="mx-auto my-4 h-px w-20"
              />

              <p
                style={{ color: theme.muted }}
                className="text-xs leading-relaxed"
              >
                {invitedGuestName ? (
                  <>
                    <span
                      className="block font-khmer text-xs font-semibold"
                      style={{ color: theme.accent }}
                    >
                      សូមគោរពអញ្ជើញ
                    </span>
                    <span
                      className="block mt-1 font-serif text-base font-semibold"
                      style={{ color: theme.text }}
                    >
                      {invitedGuestName}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block font-khmer text-xs font-medium">
                      សូមគោរពអញ្ជើញភ្ញៀវកិត្តិយស
                    </span>
                    <span className="block text-xs mt-0.5">
                      Dear Esteemed Guest
                    </span>
                  </>
                )}
              </p>

              <p className="mt-3 text-xs font-semibold tracking-wider uppercase tabular-nums">
                {couple.dateDisplay}
              </p>

              <button
                type="button"
                onClick={onOpen}
                style={{
                  backgroundColor: theme.buttonBg,
                  color: theme.buttonText,
                }}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-semibold whitespace-nowrap shadow-lg transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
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
