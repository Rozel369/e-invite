"use client";

import { Crown, Sparkles } from "lucide-react";
import type { WeddingTemplate } from "@/data/landing-data";

interface TemplateCoverPreviewProps {
  template: WeddingTemplate;
  coverUrl: string | null;
  demoCouplePhotoUrl?: string | null;
}

/**
 * Renders an authentic miniature invitation cover preview for every template card:
 * - Distinct background artwork (demo couple photo for Popular templates OR
 *   stationery/silk backdrop image blended with the template's exact palette)
 * - Actual Khmer ceremonial header, monogram crest, Khmer + English couple names
 * - Style-matched framing (Kbach corners, architectural line, floral arch, royal double arch)
 * - Clearly elevated VIP gilded frame, crest seal & champagne sheen so VIP visibly
 *   looks more luxurious than Basic.
 */
export function TemplateCoverPreview({
  template,
  coverUrl,
  demoCouplePhotoUrl,
}: TemplateCoverPreviewProps) {
  const { palette, category, tier } = template;
  const isVip = tier === "VIP Custom";
  const isBasic = tier === "Basic";
  const isDark =
    palette.bg.toLowerCase().startsWith("#1") ||
    palette.bg.toLowerCase().startsWith("#2");

  const initials = `${template.coupleEn.split(" ")[0]?.[0] ?? "A"} & ${
    template.coupleEn.split(" ").slice(-1)[0]?.[0] ?? "B"
  }`;

  // Pick a tasteful, readable background treatment per template so similar stock
  // backdrops (like Jardin de Rose vs Blossom Peony) look unmistakably distinct.
  const isBlossomPeony = template.slug === "blossom-peony" || template.id === "blossom-peony";
  const isImperial = template.slug === "imperial-champagne" || template.id === "imperial-champagne";
  const isJardin = template.slug === "jardin-de-rose" || template.id === "jardin-de-rose";
  const isGoldenPalace = template.slug === "golden-palace" || template.id === "golden-palace";

  const activePhoto = demoCouplePhotoUrl || coverUrl;
  const useDarkScrim = Boolean(demoCouplePhotoUrl) || isDark || isImperial;

  const textColor = useDarkScrim ? "#FFFDF7" : palette.text;
  const accentColor = useDarkScrim
    ? isImperial
      ? "#F3D999"
      : "#EDD294"
    : isJardin
    ? "#7A4532"
    : isBlossomPeony
    ? "#6B4A1E"
    : "#6B521D";

  const frameBorderColor = useDarkScrim
    ? isVip
      ? "rgba(240, 209, 138, 0.78)"
      : "rgba(226, 198, 134, 0.55)"
    : isVip
    ? "rgba(148, 108, 42, 0.72)"
    : `${palette.accent}70`;

  return (
    <div
      style={{ backgroundColor: palette.bg, color: textColor }}
      className="relative h-full w-full overflow-hidden select-none"
    >
      {/* Background Backdrop */}
      {activePhoto && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={activePhoto}
          alt={`${template.name} — ${template.khmerName} sample cover`}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
            demoCouplePhotoUrl ? "object-center" : isBlossomPeony ? "scale-[1.08]" : ""
          }`}
        />
      )}

      {/* Palette-tuned editorial overlay / scrim — strengthened behind Jardin & Golden Palace text */}
      {demoCouplePhotoUrl ? (
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            isJardin
              ? "bg-gradient-to-t from-[#1A1412]/90 via-[#1A1412]/48 to-[#1A1412]/52"
              : "bg-gradient-to-t from-[#0F2E27]/88 via-[#0F2E27]/38 to-[#0F2E27]/46"
          }`}
        />
      ) : isImperial ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(225,190,117,0.28)_0%,rgba(23,19,14,0.68)_52%,rgba(15,12,9,0.92)_100%)]"
        />
      ) : isGoldenPalace ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,252,244,0.92)_0%,rgba(246,238,220,0.78)_52%,rgba(196,158,82,0.24)_100%)]"
        />
      ) : isBlossomPeony ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,250,242,0.90)_0%,rgba(246,232,216,0.66)_55%,rgba(192,147,89,0.24)_100%)]"
        />
      ) : isJardin ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,244,240,0.90)_0%,rgba(244,218,210,0.58)_58%,rgba(185,131,110,0.22)_100%)]"
        />
      ) : isDark ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(28,23,18,0.48)_0%,rgba(18,16,14,0.82)_100%)]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,253,247,0.86)_0%,rgba(245,239,221,0.56)_62%,rgba(200,163,92,0.12)_100%)]"
        />
      )}

      {/* Architectural Invitation Card Frame (differentiated by category & tier) */}
      <div
        style={{ borderColor: frameBorderColor }}
        className={`pointer-events-none absolute inset-3 transition-colors ${
          category === "Floral Luxury"
            ? "rounded-t-[90px] rounded-b-xl border"
            : category === "Royal Gold"
            ? "rounded-t-[76px] rounded-b-xl border-[1.5px]"
            : category === "Modern Minimalist"
            ? "rounded-md border"
            : "rounded-xl border"
        }`}
      />

      {/* Second ornate inner border for Premium & VIP Custom */}
      {!isBasic && (
        <div
          style={{ borderColor: frameBorderColor }}
          className={`pointer-events-none absolute inset-4.5 opacity-60 ${
            category === "Floral Luxury"
              ? "rounded-t-[82px] rounded-b-lg border border-dashed"
              : category === "Royal Gold"
              ? "rounded-t-[68px] rounded-b-lg border"
              : "rounded-lg border border-dashed"
          }`}
        />
      )}

      {/* Corner Diamond Filigree for Khmer & VIP cards */}
      {(category === "Traditional Khmer" || isVip) && (
        <>
          <span
            style={{ backgroundColor: accentColor }}
            className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rotate-45 shadow-xs"
          />
          <span
            style={{ backgroundColor: accentColor }}
            className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rotate-45 shadow-xs"
          />
          <span
            style={{ backgroundColor: accentColor }}
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rotate-45 shadow-xs"
          />
          <span
            style={{ backgroundColor: accentColor }}
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rotate-45 shadow-xs"
          />
        </>
      )}

      {/* VIP Gilded Foil Corner Accent Ribbon */}
      {isVip && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(240,209,138,0.16)_0%,transparent_28%,transparent_72%,rgba(240,209,138,0.18)_100%)]"
        />
      )}

      {/* Centered Actual Invitation Cover Composition */}
      <div className="relative z-10 flex h-full flex-col items-center justify-between px-5 pt-11 pb-5 text-center">
        {/* Ceremonial Khmer Line */}
        <div>
          <p
            style={{ color: accentColor }}
            className={`font-khmer-display text-xs tracking-wide ${
              useDarkScrim
                ? "drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
                : "drop-shadow-[0_1px_2px_rgba(255,253,247,0.85)]"
            }`}
          >
            សិរីមង្គលអាពាហ៍ពិពាហ៍
          </p>
          {isVip && (
            <span
              style={{
                borderColor: frameBorderColor,
                color: accentColor,
                backgroundColor: useDarkScrim
                  ? "rgba(21,63,53,0.6)"
                  : "rgba(255,253,247,0.88)",
              }}
              className="mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase"
            >
              <Crown className="h-2.5 w-2.5" />
              <span>VIP Signature</span>
            </span>
          )}
        </div>

        {/* Monogram Crest + Couple Names (protected scrim pill for Golden Palace & Jardin legibility) */}
        <div
          className={`flex flex-col items-center ${
            isGoldenPalace || (isJardin && !demoCouplePhotoUrl)
              ? "rounded-2xl bg-ivory/75 backdrop-blur-[2px] px-4 py-2 border border-gold/25 shadow-xs"
              : ""
          }`}
        >
          <div
            style={{
              borderColor: frameBorderColor,
              backgroundColor: useDarkScrim
                ? "rgba(20, 17, 14, 0.55)"
                : "rgba(255, 253, 247, 0.88)",
              color: accentColor,
            }}
            className={`mb-1.5 flex items-center justify-center rounded-full border backdrop-blur-[2px] shadow-xs font-serif italic ${
              isVip ? "h-11 w-11 text-xs ring-2 ring-gold/35" : "h-9 w-9 text-[11px]"
            }`}
          >
            {initials}
          </div>

          <p
            className={`font-serif text-[1.22rem] sm:text-[1.32rem] font-semibold leading-tight tracking-wide ${
              useDarkScrim ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]" : ""
            }`}
          >
            {template.coupleEn}
          </p>
          <p
            style={{ color: accentColor }}
            className={`font-khmer text-xs font-semibold mt-0.5 ${
              useDarkScrim ? "drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]" : ""
            }`}
          >
            {template.coupleKh}
          </p>
        </div>

        {/* Date pill + UNIFORM Demo label on EVERY demo cover card */}
        <div className="flex flex-col items-center gap-1">
          <div
            style={{ backgroundColor: frameBorderColor }}
            className="h-px w-12 opacity-75"
          />
          <p
            className={`text-[11px] font-medium tracking-wider tabular-nums ${
              useDarkScrim ? "text-ivory/95" : "text-charcoal/90"
            }`}
          >
            {template.date}
          </p>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-khmer border ${
              useDarkScrim
                ? "bg-[#0F2E27]/85 text-gold-light border-gold/35"
                : "bg-ivory/92 text-emerald border-gold/40"
            }`}
          >
            <Sparkles className="h-2.5 w-2.5 text-gold" />
            <span>រូបភាពគំរូ / Demo</span>
          </span>
        </div>
      </div>
    </div>
  );
}
