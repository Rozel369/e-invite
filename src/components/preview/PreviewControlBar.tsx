"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Smartphone,
  Monitor,
  RotateCcw,
  Sparkles,
  Users,
  Palette,
  Type,
  UserPlus,
  Info,
} from "lucide-react";
import { getCanonicalTemplateKhName, type SiteLang } from "@/lib/i18n/translations";
import { BRAND } from "@/lib/brand";
import { getTierPolicy } from "@/lib/pricing/tiers";
import { MAX_GUEST_NAME_PARAM_LENGTH } from "@/lib/security/validation";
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
  elderMode?: boolean;
  onToggleElderMode?: () => void;
  lang?: SiteLang;
  onToggleLang?: (next?: SiteLang) => void;
  guestNameInput?: string;
  onChangeGuestName?: (value: string) => void;
}

export function PreviewControlBar({
  template,
  viewportMode,
  onChangeViewport,
  selectedCouple,
  onChangeCouple,
  onReplayCover,
  onUseTemplate,
  elderMode = false,
  onToggleElderMode,
  lang = "kh",
  onToggleLang,
  guestNameInput = "",
  onChangeGuestName,
}: PreviewControlBarProps) {
  const isKh = lang === "kh";
  const router = useRouter();
  const tierPolicy = getTierPolicy(template.tier);

  return (
    <header className="sticky top-2 sm:top-3 z-40 mx-auto max-w-7xl px-2.5 sm:px-6 w-full space-y-2">
      <div className="glass-nav rounded-2xl xl:rounded-full border border-gold/35 shadow-[0_14px_40px_rgba(21,63,53,0.10)] px-2.5 py-2 sm:px-4 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2">
        {/* Left: Brand Icon + Back + Template Selector */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 xl:flex-initial">
          <Link
            href="/"
            aria-label={`${BRAND.name} Home`}
            className="hidden sm:inline-flex shrink-0 items-center focus:outline-none"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.assets.iconTransparent}
              alt={BRAND.name}
              width={28}
              height={26}
              className="h-6 w-auto object-contain"
            />
          </Link>
          <Link
            href="/#templates"
            className="inline-flex min-h-[44px] xl:min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-emerald/25 bg-ivory px-3 py-1.5 text-xs font-semibold text-emerald hover:border-gold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-bronze" />
            <span className={isKh ? "font-khmer" : ""}>
              {isKh ? "ត្រឡប់" : "Back"}
            </span>
          </Link>

          <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/35 bg-ivory px-2.5 sm:px-3 py-1 min-w-0 flex-1 sm:flex-initial">
            <Palette className="h-3.5 w-3.5 text-bronze shrink-0" />
            <label htmlFor="template-switcher" className="sr-only">
              Switch template preview
            </label>
            <select
              id="template-switcher"
              value={template.slug}
              onChange={(e) =>
                router.push(`/preview/${e.target.value as PreviewSlug}`)
              }
              className={`bg-transparent text-xs font-semibold text-charcoal focus:outline-none cursor-pointer pr-1 min-w-0 w-full sm:w-auto sm:min-w-[190px] max-w-[260px] truncate ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {PREVIEW_SLUGS.map((slug) => {
                const item = PREVIEW_TEMPLATES[slug];
                const label = isKh
                  ? `${getCanonicalTemplateKhName(slug, item.khmerName)} (${item.tier})`
                  : `${item.name} (${item.tier})`;
                return (
                  <option key={slug} value={slug}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Center: Viewport Toggle + Sample Couple Switcher + Large-Text Toggle + Replay */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap w-full xl:w-auto justify-between sm:justify-start">
          <div
            role="group"
            aria-label={isKh ? "ទំហំអេក្រង់គំរូ" : "Preview viewport size"}
            className="hidden md:inline-flex items-center rounded-full bg-cream-dark/85 p-0.5 border border-gold/25"
          >
            <button
              type="button"
              onClick={() => onChangeViewport("mobile")}
              aria-pressed={viewportMode === "mobile"}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                isKh ? "font-khmer" : ""
              } ${
                viewportMode === "mobile"
                  ? "bg-emerald text-gold-light shadow-xs"
                  : "text-charcoal/80 hover:text-emerald"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>{isKh ? "ទូរស័ព្ទ" : "Mobile"}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewport("desktop")}
              aria-pressed={viewportMode === "desktop"}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                isKh ? "font-khmer" : ""
              } ${
                viewportMode === "desktop"
                  ? "bg-emerald text-gold-light shadow-xs"
                  : "text-charcoal/80 hover:text-emerald"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>{isKh ? "កុំព្យូទ័រ" : "Desktop"}</span>
            </button>
          </div>

          <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-2.5 sm:px-3 py-1 min-w-0 max-w-[165px] sm:max-w-none">
            <Users className="h-3.5 w-3.5 text-bronze shrink-0" />
            <label htmlFor="couple-switcher" className="sr-only">
              Switch sample couple names
            </label>
            <select
              id="couple-switcher"
              value={selectedCouple.id}
              onChange={(e) => onChangeCouple(e.target.value)}
              className="bg-transparent text-xs font-semibold text-charcoal focus:outline-none cursor-pointer pr-1 min-w-0 truncate"
            >
              {SAMPLE_COUPLES.map((c) => (
                <option key={c.id} value={c.id}>
                  {`${c.groomEn} & ${c.brideEn}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Large-Text toggle — Khmer-first in KH mode, English-first in EN mode */}
            {onToggleElderMode && (
              <button
                type="button"
                onClick={onToggleElderMode}
                aria-pressed={elderMode}
                title={
                  elderMode
                    ? isKh
                      ? "ប្តូរទៅទំហំអក្សរធម្មតា"
                      : "Switch to normal text size"
                    : isKh
                    ? "ប្តូរទៅទំហំអក្សរធំ"
                    : "Switch to larger text size"
                }
                className={`inline-flex min-h-[44px] xl:min-h-[38px] items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  elderMode
                    ? "bg-emerald text-gold-light border-emerald shadow-xs"
                    : "border-gold/35 bg-ivory text-emerald hover:border-gold"
                }`}
              >
                <Type className="h-3.5 w-3.5 shrink-0" />
                <span className={isKh ? "font-khmer" : ""}>
                  {elderMode
                    ? isKh
                      ? "អក្សរធម្មតា / Normal"
                      : "Normal"
                    : isKh
                    ? "អក្សរធំ / Large Text"
                    : "Large Text"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onReplayCover}
              title={
                isKh
                  ? "បើកក្របធៀបការម្តងទៀត"
                  : "Replay envelope / curtain opening"
              }
              aria-label={isKh ? "បើកក្របធៀបការម្តងទៀត" : "Replay cover animation"}
              className="inline-flex h-[44px] w-[44px] xl:h-[38px] xl:w-[38px] shrink-0 items-center justify-center rounded-full border border-gold/35 bg-ivory text-emerald hover:border-gold transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Segmented Lang Control + Order CTA */}
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          {onToggleLang && (
            <div
              role="group"
              aria-label="Preview language switcher"
              className="inline-flex items-center rounded-full border border-gold/40 bg-ivory p-0.5"
            >
              <button
                type="button"
                onClick={() => onToggleLang("kh")}
                aria-pressed={isKh}
                className={`min-h-[44px] min-w-[44px] xl:min-h-[34px] xl:min-w-0 rounded-full px-2.5 text-xs font-semibold font-khmer transition-all whitespace-nowrap ${
                  isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted hover:text-emerald"
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => onToggleLang("en")}
                aria-pressed={!isKh}
                className={`min-h-[44px] min-w-[44px] xl:min-h-[34px] xl:min-w-0 rounded-full px-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  !isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted hover:text-emerald"
                }`}
              >
                EN
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={onUseTemplate}
            className="inline-flex min-h-[44px] xl:min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-4 sm:px-5 py-1.5 text-xs font-semibold text-charcoal shadow-sm transition-transform hover:-translate-y-0.5 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className={isKh ? "font-khmer" : ""}>
              {isKh ? "បញ្ជាទិញ" : "Order Now"}
            </span>
          </button>
        </div>
      </div>

      {/* Live ?to= Guest Name Demo Row */}
      <div className="flex justify-center">
        {tierPolicy.includesPersonalizedGuestUrl && onChangeGuestName ? (
          <div className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 rounded-2xl sm:rounded-full border border-gold/35 bg-ivory/95 px-3.5 py-2 shadow-sm max-w-full w-full sm:w-auto">
            <label
              htmlFor="preview-guest-name"
              className={`inline-flex items-center gap-1.5 text-xs font-semibold text-emerald whitespace-nowrap ${
                isKh ? "font-khmer" : ""
              }`}
            >
              <UserPlus className="h-3.5 w-3.5 text-bronze shrink-0" />
              <span>
                {isKh
                  ? "សាកឈ្មោះភ្ញៀវ / Try a guest name"
                  : "Try a guest name / សាកឈ្មោះភ្ញៀវ"}
              </span>
            </label>
            <input
              id="preview-guest-name"
              type="text"
              maxLength={MAX_GUEST_NAME_PARAM_LENGTH}
              value={guestNameInput}
              onChange={(e) => onChangeGuestName(e.target.value)}
              placeholder={
                isKh
                  ? "ឧ. លោក ដារ៉ា ឬ Mr. Dara"
                  : "e.g. Mr. & Mrs. Dara"
              }
              className={`min-h-[36px] w-full sm:w-52 rounded-full border border-gold/40 bg-cream px-3 py-1 text-xs text-charcoal placeholder:text-muted focus:border-emerald focus:bg-ivory focus:outline-none ${
                isKh ? "font-khmer" : ""
              }`}
            />
          </div>
        ) : (
          <p
            className={`inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory/90 px-3.5 py-1.5 text-xs text-charcoal/85 shadow-xs ${
              isKh ? "font-khmer" : ""
            }`}
          >
            <Info className="h-3.5 w-3.5 text-bronze shrink-0" />
            <span>
              {isKh
                ? "តំណភ្ជាប់ឈ្មោះភ្ញៀវ (?to=) សម្រាប់តែកញ្ចប់ Premium+"
                : "Guest-name links (?to=) are Premium+"}
            </span>
          </p>
        )}
      </div>
    </header>
  );
}
