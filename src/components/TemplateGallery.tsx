"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Check,
  Sparkles,
  X,
  MapPin,
  QrCode,
  Heart,
  Calendar,
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";
import {
  TEMPLATE_CATEGORIES,
  WEDDING_TEMPLATES,
  type TemplateCategory,
  type WeddingTemplate,
} from "@/data/landing-data";
import { resolvePreviewSlug } from "@/data/preview-templates";
import {
  translateCategory,
  translateTierLabel,
  type SiteLang,
} from "@/lib/i18n/translations";
import {
  getTemplateCoverUrl,
  sortTemplatesDeterministically,
  templateRowToWeddingTemplate,
  type TemplateRow,
} from "@/lib/supabase/types";
import { Reveal } from "./Reveal";
import { TemplateArtwork } from "./TemplateArtwork";
import { TemplateCoverPreview } from "./TemplateCoverPreview";

interface TemplateGalleryProps {
  templates: TemplateRow[];
  selectedTemplate: WeddingTemplate | null;
  onSelectTemplate: (template: WeddingTemplate) => void;
  onOrderTemplate?: (template: WeddingTemplate) => void;
  previewTemplate: WeddingTemplate | null;
  onClosePreview: () => void;
  editMode?: boolean;
  onAddTemplate?: () => void;
  onEditTemplate?: (row: TemplateRow) => void;
  onDeleteTemplate?: (row: TemplateRow) => void;
  lang?: SiteLang;
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function toKhmerNumeral(num: number): string {
  return String(num)
    .split("")
    .map((ch) => KHMER_DIGITS[Number(ch)] ?? ch)
    .join("");
}

// Fallback Khmer descriptions by slug so DB-driven rows always show Khmer copy
const TEMPLATE_DESC_KH_BY_SLUG: Record<string, string> = Object.fromEntries(
  WEDDING_TEMPLATES.map((t) => [t.slug ?? t.id, t.descriptionKh ?? ""])
);

// Demo couple photography for the two Popular templates (clearly labelled Demo in UI)
// TODO(owner): Replace with owner-supplied client wedding photos once permissioned.
const DEMO_COUPLE_COVERS: Record<string, string> = {
  "angkor-heritage": "/images/demo/couple-heritage.jpg",
  "jardin-de-rose": "/images/demo/couple-garden.jpg",
};

function getStartingPriceLabel(tier: WeddingTemplate["tier"], isKh: boolean): string {
  if (tier === "Basic") return isKh ? "ចាប់ពី $29" : "From $29";
  if (tier === "VIP Custom") return isKh ? "ចាប់ពី $119" : "From $119";
  return isKh ? "ចាប់ពី $59" : "From $59";
}

export function TemplateGallery({
  templates,
  selectedTemplate,
  onSelectTemplate,
  onOrderTemplate,
  previewTemplate,
  onClosePreview,
  editMode = false,
  onAddTemplate,
  onEditTemplate,
  onDeleteTemplate,
  lang = "kh",
}: TemplateGalleryProps) {
  const isKh = lang === "kh";
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>("All");

  const orderedTemplates = sortTemplatesDeterministically(templates);

  // Enforce max 2 "Popular" badges across the entire catalog
  const popularIds = new Set(
    orderedTemplates
      .filter((t) => t.is_featured)
      .slice(0, 2)
      .map((t) => t.id)
  );

  const mappedTemplates = orderedTemplates.map((row) => {
    const base = templateRowToWeddingTemplate(row);
    const slug = row.slug || base.slug;
    return {
      row,
      card: {
        ...base,
        descriptionKh: base.descriptionKh || TEMPLATE_DESC_KH_BY_SLUG[slug] || undefined,
        popular: popularIds.has(row.id),
      },
      coverUrl: getTemplateCoverUrl(row),
      demoCouplePhotoUrl: DEMO_COUPLE_COVERS[slug] ?? null,
    };
  });

  const filteredTemplates =
    activeCategory === "All"
      ? mappedTemplates
      : mappedTemplates.filter((item) => item.row.category === activeCategory);

  const resultCount = filteredTemplates.length;
  const isFewResults = resultCount > 0 && resultCount < 4;

  const handleOrderNow = (template: WeddingTemplate) => {
    if (onOrderTemplate) {
      onOrderTemplate(template);
      return;
    }
    onSelectTemplate(template);
    onClosePreview();
    const pricingEl = document.getElementById("pricing");
    if (pricingEl) {
      pricingEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="templates" className="relative py-12 sm:py-16 bg-cream">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <Reveal className="text-center max-w-2xl mx-auto">
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-bronze ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "គំរូធៀបការប្រណីត" : "Curated Collection"}
          </span>
          <h2
            className={`mt-2.5 font-semibold text-emerald text-balance ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-[1.55]"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.5rem] leading-tight"
            }`}
          >
            {isKh ? (
              "ជ្រើសរើសគំរូធៀបការរបស់អ្នក"
            ) : (
              <>
                Signature Invitation{" "}
                <span className="italic text-bronze">Templates</span>
              </>
            )}
          </h2>
          <p
            className={`mt-3 text-[15px] sm:text-base text-muted text-pretty max-w-[36rem] mx-auto ${
              isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
            }`}
          >
            {isKh
              ? "ស្វែងយល់ពីការរចនាទាំង ៨ ម៉ូដ — ចាប់ពីក្បាច់ប្រពៃណីខ្មែរ រហូតដល់ស្ទីលសាមញ្ញទំនើប។"
              : "Explore 8 designs tailored to every aesthetic — from regal Khmer Kbach heritage to serene modern minimalism."}
          </p>

          {editMode && onAddTemplate && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onAddTemplate}
                className="inline-flex items-center gap-2 rounded-full bg-emerald px-5 py-2.5 text-xs font-semibold text-gold-light border border-gold/40 shadow-md hover:bg-emerald-soft"
              >
                <Plus className="h-3.5 w-3.5 text-gold" />
                <span>Add New Template (Drag &amp; Drop Image)</span>
              </button>
            </div>
          )}
        </Reveal>

        {/* Category Filter Tabs — horizontally scrollable on mobile, centered wrap on desktop */}
        <div
          role="tablist"
          aria-label="Filter wedding invitation templates by style"
          className="mt-7 flex items-center sm:justify-center gap-2 overflow-x-auto pb-2 no-scrollbar sm:flex-wrap sm:overflow-visible"
        >
          {TEMPLATE_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 min-h-[42px] rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-250 whitespace-nowrap ${
                  isKh ? "font-khmer" : ""
                } ${
                  isActive
                    ? "bg-emerald text-gold-light shadow-[0_8px_20px_rgba(21,63,53,0.22)]"
                    : "bg-ivory border border-gold/30 text-charcoal/85 hover:border-emerald/45 hover:text-emerald"
                }`}
              >
                {translateCategory(category, lang)}
              </button>
            );
          })}
        </div>

        {/* Result Count Indicator — prominent when filtered */}
        <div className="mt-3 text-center">
          <p
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-full bg-ivory/80 border border-gold/25 px-3.5 py-1 text-xs font-medium text-bronze ${
              isKh ? "font-khmer" : ""
            }`}
          >
            {isKh
              ? `បង្ហាញ ${toKhmerNumeral(resultCount)} ម៉ូដ${
                  activeCategory !== "All"
                    ? ` • ${translateCategory(activeCategory, lang)}`
                    : ""
                }`
              : `Showing ${resultCount} design${resultCount === 1 ? "" : "s"}${
                  activeCategory !== "All" ? ` • ${activeCategory}` : ""
                }`}
          </p>
        </div>

        {/* Selected Template Banner */}
        <AnimatePresence>
          {selectedTemplate && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-4 mx-auto max-w-xl flex items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-ivory px-4 py-3 text-xs sm:text-sm shadow-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-charcoal truncate">
                  {isKh ? "បានជ្រើស៖ " : "Selected: "}
                  <strong className="font-semibold">
                    {selectedTemplate.name}
                  </strong>{" "}
                  <span className="font-khmer text-bronze">
                    ({selectedTemplate.khmerName})
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleOrderNow(selectedTemplate)}
                className="font-semibold text-emerald hover:underline shrink-0"
              >
                {isKh ? "បញ្ជាទិញ →" : "Order Now →"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Template Cards Grid — centered flex layout when filtered (< 4 cards) to prevent empty bands */}
        <div
          className={`mt-7 ${
            isFewResults
              ? "flex flex-wrap justify-center gap-5"
              : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          }`}
        >
          {filteredTemplates.map(({ row, card: template, coverUrl, demoCouplePhotoUrl }) => {
            const isSelected = selectedTemplate?.id === template.id;
            const previewSlug = resolvePreviewSlug(row.slug || template.category);
            const isVip = template.tier === "VIP Custom";
            return (
              <article
                key={row.id}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-ivory transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(21,63,53,0.14)] ${
                  isFewResults
                    ? "w-full sm:w-[calc(50%-0.625rem)] lg:w-[295px]"
                    : "w-full"
                } ${
                  editMode
                    ? "border-dashed border-gold ring-1 ring-gold/40"
                    : isSelected
                    ? "border-emerald ring-2 ring-emerald/25 shadow-[0_16px_36px_rgba(21,63,53,0.16)]"
                    : isVip
                    ? "border-gold/55 shadow-[0_10px_28px_rgba(127,98,36,0.10)]"
                    : "border-gold/25 shadow-[0_8px_22px_rgba(21,63,53,0.04)]"
                }`}
              >
                {/* Visual Preview Area — composed miniature invitation cover */}
                <div className="relative h-64 w-full overflow-hidden bg-cream-dark">
                  <TemplateCoverPreview
                    template={template}
                    coverUrl={coverUrl}
                    demoCouplePhotoUrl={demoCouplePhotoUrl}
                  />

                  {/* Subtle desktop phone-frame preview notch hint on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden lg:flex items-center justify-center absolute top-2 left-1/2 -translate-x-1/2 h-1.5 w-14 rounded-full bg-white/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  {/* Top Floating Badges — >= 12px microtext, emerald brand */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none z-20">
                    <span
                      className={`rounded-full bg-emerald/90 backdrop-blur-md px-2.5 py-0.5 text-[12px] font-medium text-ivory border border-gold/30 truncate ${
                        isKh ? "font-khmer" : ""
                      }`}
                    >
                      {translateCategory(template.category, lang)}
                    </span>
                    {template.popular && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-[12px] font-semibold text-charcoal shadow-xs">
                        <Sparkles className="h-3 w-3" />
                        <span>{isKh ? "ពេញនិយម" : "Popular"}</span>
                      </span>
                    )}
                  </div>

                  {/* Admin Edit Overlay */}
                  {editMode && (
                    <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5">
                      {onEditTemplate && (
                        <button
                          type="button"
                          onClick={() => onEditTemplate(row)}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald px-3 py-1.5 text-xs font-semibold text-gold-light border border-gold/40 shadow-md hover:bg-emerald-soft"
                        >
                          <Pencil className="h-3 w-3 text-gold" />
                          <span>Edit</span>
                        </button>
                      )}
                      {onDeleteTemplate && (
                        <button
                          type="button"
                          onClick={() => onDeleteTemplate(row)}
                          aria-label={`Delete ${template.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-600/95 text-white shadow-md hover:bg-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Body v2: Khmer-first title, bilingual description, 2-line venue/date, price-from */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={`text-base sm:text-[17px] font-semibold text-charcoal leading-snug ${
                          isKh ? "font-khmer" : "font-serif"
                        }`}
                      >
                        {isKh ? template.khmerName : template.name}
                      </h3>
                      <p
                        className={`text-xs text-bronze mt-0.5 ${
                          isKh ? "" : "font-khmer"
                        }`}
                      >
                        {isKh ? template.name : template.khmerName}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold shrink-0 whitespace-nowrap ${
                        isVip
                          ? "border-gold bg-gold/20 text-bronze-dark"
                          : "border-gold/30 bg-cream text-emerald"
                      }`}
                    >
                      {translateTierLabel(template.tier, lang).replace("កញ្ចប់ ", "")}
                    </span>
                  </div>

                  {/* Khmer one-line description with English secondary */}
                  <div className="mt-2.5 flex-1 space-y-1">
                    <p
                      className={`text-[13.5px] sm:text-sm text-charcoal/85 ${
                        isKh ? "font-khmer leading-[1.72]" : "leading-relaxed"
                      }`}
                    >
                      {isKh && template.descriptionKh
                        ? template.descriptionKh
                        : template.description}
                    </p>
                    {isKh && (
                      <p className="text-xs text-muted line-clamp-1">
                        {template.description}
                      </p>
                    )}
                  </div>

                  {/* Venue & Date Meta on TWO clean lines (never truncates long venues) */}
                  <div className="mt-3 rounded-xl bg-cream/70 border border-gold/20 px-3 py-2 space-y-1 text-xs text-muted">
                    <div className="flex items-center gap-1.5 font-medium text-charcoal/85">
                      <Calendar className="h-3.5 w-3.5 text-bronze shrink-0" />
                      <span>{template.date}</span>
                    </div>
                    <div className="flex items-start gap-1.5 leading-snug">
                      <MapPin className="h-3.5 w-3.5 text-bronze shrink-0 mt-0.5" />
                      <span>{template.venue}</span>
                    </div>
                  </div>

                  {/* Starting Price Row */}
                  <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-gold/15">
                    <span className="text-muted font-medium">
                      {isKh ? "តម្លៃកញ្ចប់" : "Package Price"}
                    </span>
                    <span
                      className={`font-semibold text-emerald ${
                        isKh ? "font-khmer text-[13px]" : "text-sm"
                      }`}
                    >
                      {getStartingPriceLabel(template.tier, isKh)}
                    </span>
                  </div>

                  {/* Actions — Brand Emerald discipline */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <Link
                      href={`/preview/${previewSlug}`}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-emerald/20 bg-cream px-2.5 py-2 text-xs font-semibold text-emerald whitespace-nowrap transition-colors hover:border-gold hover:bg-cream-dark"
                    >
                      <Eye className="h-3.5 w-3.5 text-bronze shrink-0" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh ? "មើលគំរូ" : "Preview"}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOrderNow(template)}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                        isSelected
                          ? "bg-gold text-charcoal shadow-xs"
                          : "bg-emerald text-ivory hover:bg-emerald-soft"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-light" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh ? "បញ្ជាទិញ" : "Order"}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive Live Preview Modal (kept for legacy triggers) */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-dark/75 backdrop-blur-md p-4"
            onClick={onClosePreview}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${previewTemplate.name} live preview`}
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-[32px] border border-gold/30 bg-ivory shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={onClosePreview}
                aria-label="Close live preview"
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-emerald text-ivory hover:bg-emerald-soft transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-col justify-center bg-cream-dark/50 p-5 sm:p-7">
                <div className="overflow-hidden rounded-[26px] border border-gold/35 shadow-lg">
                  <TemplateArtwork template={previewTemplate} />
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-bronze border border-gold/25">
                    <span>{previewTemplate.category}</span>
                    <span>•</span>
                    <span>{previewTemplate.tier} Tier</span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                    {previewTemplate.name}
                  </h3>
                  <p className="font-khmer text-sm text-bronze mt-0.5">
                    {previewTemplate.khmerName}
                  </p>
                  <p className="mt-3 text-sm text-muted leading-relaxed">
                    {previewTemplate.description}
                  </p>

                  <div className="mt-6 space-y-2.5 border-t border-gold/20 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Included in this interactive design
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 text-xs text-charcoal/85">
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <Calendar className="h-3.5 w-3.5 text-bronze shrink-0" />
                        <span>Live Countdown</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <MapPin className="h-3.5 w-3.5 text-bronze shrink-0" />
                        <span>Google Maps</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <Heart className="h-3.5 w-3.5 text-bronze shrink-0" />
                        <span>Digital RSVP</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <QrCode className="h-3.5 w-3.5 text-bronze shrink-0" />
                        <span>{isKh ? "ចំណងដៃ KHQR" : "KHQR Blessing"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex flex-col gap-2.5">
                  <Link
                    href={`/preview/${resolvePreviewSlug(
                      previewTemplate.slug || previewTemplate.category
                    )}`}
                    className="w-full text-center rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3.5 text-sm font-semibold text-charcoal shadow-md hover:brightness-105 transition-all"
                  >
                    Open Full Interactive Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOrderNow(previewTemplate)}
                    className="w-full rounded-full bg-emerald py-3 text-sm font-semibold text-ivory shadow-sm hover:bg-emerald-soft transition-colors"
                  >
                    Order Now
                  </button>
                  <button
                    type="button"
                    onClick={onClosePreview}
                    className="w-full rounded-full border border-gold/30 py-2.5 text-xs font-medium text-muted hover:text-charcoal transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
