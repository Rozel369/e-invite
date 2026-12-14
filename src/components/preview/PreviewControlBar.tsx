"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Smartphone,
  Monitor,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import {
  PREVIEW_SLUGS,
  PREVIEW_TEMPLATES,
  SAMPLE_COUPLES,
  type PreviewSlug,
  type PreviewTemplateConfig,
  type SampleCouple,
} from "@/data/preview-templates";

interface PreviewControlBarProps {
  template: PreviewTemplateConfig;
  viewportMode: "mobile" | "desktop";
  onChangeViewport: (mode: "mobile" | "desktop") => void;
  selectedCouple: SampleCouple;
  onChangeCouple: (coupleId: string) => void;
  onReplayCover: () => void;
  onUseTemplate: () => void;
}

export function PreviewControlBar({
  template,
  viewportMode,
  onChangeViewport,
  selectedCouple,
  onChangeCouple,
  onReplayCover,
  onUseTemplate,
}: PreviewControlBarProps) {
  return (
    <header className="sticky top-3 z-40 mx-auto max-w-7xl px-3 sm:px-6">
      <div className="glass-nav rounded-2xl lg:rounded-full border border-gold/30 shadow-[0_14px_40px_rgba(28,27,26,0.10)] px-3 py-2 sm:px-4 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
        {/* Left: Back + Template Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/#templates"
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-gold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-gold-dark" />
            <span className="hidden sm:inline">Back</span>
          </Link>

          <div
            role="navigation"
            aria-label="Switch preview template"
            className="flex items-center gap-1 rounded-full bg-cream-dark/80 p-1 border border-gold/20"
          >
            {PREVIEW_SLUGS.map((slug: PreviewSlug) => {
              const item = PREVIEW_TEMPLATES[slug];
              const active = slug === template.slug;
              return (
                <Link
                  key={slug}
                  href={`/preview/${slug}`}
                  className={`rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-semibold transition-all whitespace-nowrap ${
                    active
                      ? "bg-charcoal text-gold-light shadow-xs"
                      : "text-charcoal/75 hover:text-charcoal"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Center: Viewport Toggle + Sample Couple Switcher */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mobile (390px) / Desktop Toggle */}
          <div
            role="group"
            aria-label="Preview viewport size"
            className="hidden md:inline-flex items-center rounded-full bg-cream-dark/80 p-1 border border-gold/20"
          >
            <button
              type="button"
              onClick={() => onChangeViewport("mobile")}
              aria-pressed={viewportMode === "mobile"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                viewportMode === "mobile"
                  ? "bg-charcoal text-gold-light shadow-xs"
                  : "text-charcoal/75 hover:text-charcoal"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Mobile 390px</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewport("desktop")}
              aria-pressed={viewportMode === "desktop"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                viewportMode === "desktop"
                  ? "bg-charcoal text-gold-light shadow-xs"
                  : "text-charcoal/75 hover:text-charcoal"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
          </div>

          {/* Sample Couple Switcher */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-3 py-1.5">
            <Users className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            <label htmlFor="couple-switcher" className="sr-only">
              Switch sample couple names
            </label>
            <select
              id="couple-switcher"
              value={selectedCouple.id}
              onChange={(e) => onChangeCouple(e.target.value)}
              className="bg-transparent text-xs font-semibold text-charcoal focus:outline-none cursor-pointer pr-1"
            >
              {SAMPLE_COUPLES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.groomEn} &amp; {c.brideEn}
                </option>
              ))}
            </select>
          </div>

          {/* Replay Cover Button */}
          <button
            type="button"
            onClick={onReplayCover}
            title="Replay envelope / curtain opening"
            aria-label="Replay cover animation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 bg-ivory text-charcoal hover:border-gold hover:text-gold-dark transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right: Primary Use This Template CTA */}
        <button
          type="button"
          onClick={onUseTemplate}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-4 sm:px-5 py-2 text-xs font-semibold text-charcoal shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Order Now</span>
        </button>
      </div>
    </header>
  );
}
