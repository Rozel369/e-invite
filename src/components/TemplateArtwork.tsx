"use client";

import type { WeddingTemplate } from "@/data/landing-data";

interface TemplateArtworkProps {
  template: WeddingTemplate;
  compact?: boolean;
}

export function TemplateArtwork({
  template,
  compact = false,
}: TemplateArtworkProps) {
  const { palette, category } = template;

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
      }}
      className={`relative w-full overflow-hidden flex flex-col items-center justify-between text-center select-none ${
        compact ? "h-64 p-5" : "min-h-[340px] p-7"
      }`}
    >
      {/* Category-specific Ornate Architectural / Floral Layer */}
      {category === "Traditional Khmer" && (
        <>
          <div
            style={{ borderColor: `${palette.accent}66` }}
            className="pointer-events-none absolute inset-3 rounded-xl border"
          />
          <div
            style={{ borderColor: `${palette.accent}44` }}
            className="pointer-events-none absolute inset-4.5 rounded-lg border border-dashed"
          />
          {/* Corner Diamond Motifs */}
          <div
            style={{ backgroundColor: palette.accent }}
            className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rotate-45 opacity-80"
          />
          <div
            style={{ backgroundColor: palette.accent }}
            className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 rotate-45 opacity-80"
          />
          <div
            style={{ backgroundColor: palette.accent }}
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rotate-45 opacity-80"
          />
          <div
            style={{ backgroundColor: palette.accent }}
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rotate-45 opacity-80"
          />
        </>
      )}

      {category === "Modern Minimalist" && (
        <>
          <div
            style={{ borderColor: palette.border }}
            className="pointer-events-none absolute inset-4 border"
          />
          <div
            style={{ backgroundColor: palette.accent }}
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-8 w-px opacity-50"
          />
        </>
      )}

      {category === "Floral Luxury" && (
        <>
          {/* Soft Botanical Watercolor Orbs */}
          <div
            style={{ backgroundColor: `${palette.accent}22` }}
            className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full blur-2xl"
          />
          <div
            style={{ backgroundColor: `${palette.accent}24` }}
            className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full blur-2xl"
          />
          <div
            style={{ borderColor: `${palette.accent}55` }}
            className="pointer-events-none absolute inset-3.5 rounded-t-[110px] rounded-b-2xl border"
          />
        </>
      )}

      {category === "Royal Gold" && (
        <>
          <div
            style={{
              background: `radial-gradient(circle at 50% 25%, ${palette.accent}26, transparent 68%)`,
            }}
            className="pointer-events-none absolute inset-0"
          />
          <div
            style={{ borderColor: `${palette.accent}80` }}
            className="pointer-events-none absolute inset-3 rounded-t-[90px] rounded-b-xl border-2"
          />
          <div
            style={{ borderColor: `${palette.accent}40` }}
            className="pointer-events-none absolute inset-4.5 rounded-t-[82px] rounded-b-lg border"
          />
        </>
      )}

      {/* Top Ceremonial Heading */}
      <div className="relative z-10 pt-2">
        <p
          style={{ color: palette.accent }}
          className="font-khmer-display text-[11px] tracking-wide"
        >
          សិរីមង្គលអាពាហ៍ពិពាហ៍
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.22em] opacity-80">
          Wedding Invitation
        </p>
      </div>

      {/* Center Couple Names */}
      <div className="relative z-10 my-2 flex flex-col items-center">
        <div
          style={{
            borderColor: `${palette.accent}70`,
            color: palette.accent,
          }}
          className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border text-xs font-serif italic"
        >
          {template.coupleEn.split(" ")[0][0]}&amp;
          {template.coupleEn.split(" ").slice(-1)[0][0]}
        </div>
        <h4 className="font-serif text-2xl sm:text-[1.65rem] font-medium tracking-wide leading-tight">
          {template.coupleEn}
        </h4>
        <p
          style={{ color: palette.accent }}
          className="font-khmer text-xs mt-1 font-medium"
        >
          {template.coupleKh}
        </p>
      </div>

      {/* Bottom Date & Venue */}
      <div className="relative z-10 pb-1">
        <div
          style={{ backgroundColor: `${palette.accent}55` }}
          className="mx-auto mb-2.5 h-px w-16"
        />
        <p className="text-[11px] font-medium tracking-wider uppercase opacity-85">
          {template.date}
        </p>
        <p className="mt-0.5 text-[11px] opacity-80 line-clamp-1 max-w-[210px]">
          {template.venue}
        </p>
      </div>
    </div>
  );
}
