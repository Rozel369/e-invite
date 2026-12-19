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
import { TemplateArtwork } from "./TemplateArtwork";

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

  const mappedTemplates = orderedTemplates.map((row) => ({
    row,
    card: {
      ...templateRowToWeddingTemplate(row),
      popular: popularIds.has(row.id),
    },
    coverUrl: getTemplateCoverUrl(row),
  }));

  const filteredTemplates =
    activeCategory === "All"
      ? mappedTemplates
      : mappedTemplates.filter((item) => item.row.category === activeCategory);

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
    <section id="templates" className="relative py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto"
        >
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-gold-dark ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "គំរូធៀបការប្រណីត" : "Curated Collection"}
          </span>
          <h2
            className={`mt-3 font-semibold text-charcoal leading-tight ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-relaxed"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.6rem]"
            }`}
          >
            {isKh ? (
              "ជ្រើសរើសគំរូធៀបការរបស់អ្នក"
            ) : (
              <>
                Signature Invitation{" "}
                <span className="italic text-gold-dark">Templates</span>
              </>
            )}
          </h2>
          <p
            className={`mt-4 text-sm sm:text-base text-muted leading-relaxed ${
              isKh ? "font-khmer" : ""
            }`}
          >
            {isKh
              ? "ស្វែងយល់ពីការរចនាទាំង ៨ ម៉ូដ — ចាប់ពីក្បាច់ប្រពៃណីខ្មែរ រហូតដល់ស្ទីលសាមញ្ញទំនើប។"
              : "Explore 8 designs tailored to every aesthetic — from regal Khmer Kbach heritage to serene modern minimalism."}
          </p>

          {editMode && onAddTemplate && (
            <div className="mt-6">
              <button
                type="button"
                onClick={onAddTemplate}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-gold-light border border-gold/40 shadow-md hover:bg-charcoal-soft"
              >
                <Plus className="h-3.5 w-3.5 text-gold" />
                <span>Add New Template (Drag &amp; Drop Image)</span>
              </button>
            </div>
          )}
        </motion.div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter wedding invitation templates by style"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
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
                className={`relative rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition-all duration-300 ${
                  isKh ? "font-khmer" : ""
                } ${
                  isActive
                    ? "bg-charcoal text-gold-light shadow-[0_10px_24px_rgba(28,27,26,0.16)]"
                    : "bg-ivory border border-gold/25 text-charcoal/80 hover:border-gold hover:text-charcoal"
                }`}
              >
                {translateCategory(category, lang)}
              </button>
            );
          })}
        </div>

        {/* Selected Template Banner */}
        <AnimatePresence>
          {selectedTemplate && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 mx-auto max-w-xl flex items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-ivory px-4 py-3 text-xs sm:text-sm shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/20 text-gold-dark">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-charcoal">
                  Selected:{" "}
                  <strong className="font-semibold">
                    {selectedTemplate.name}
                  </strong>{" "}
                  <span className="font-khmer text-gold-dark">
                    ({selectedTemplate.khmerName})
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleOrderNow(selectedTemplate)}
                className="font-semibold text-gold-dark hover:underline shrink-0"
              >
                Order Now →
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filterable Template Cards Grid */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredTemplates.map(({ row, card: template, coverUrl }) => {
              const isSelected = selectedTemplate?.id === template.id;
              const previewSlug = resolvePreviewSlug(row.slug || template.category);
              return (
                <motion.article
                  key={row.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35 }}
                  className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-ivory transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(28,27,26,0.10)] ${
                    editMode
                      ? "border-dashed border-gold ring-1 ring-gold/40"
                      : isSelected
                      ? "border-gold ring-2 ring-gold/30 shadow-[0_18px_40px_rgba(198,161,91,0.18)]"
                      : "border-gold/20 shadow-[0_8px_24px_rgba(28,27,26,0.04)]"
                  }`}
                >
                  {/* Visual Preview Area — real cover image with clean bottom scrim */}
                  <div className="relative h-60 w-full overflow-hidden bg-cream-dark">
                    <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
                      {coverUrl ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverUrl}
                            alt={`${template.name} — ${template.khmerName} sample cover`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-charcoal/35"
                          />
                          {/* Subtle couple & date sample overlay anchored cleanly at bottom */}
                          <div className="absolute inset-x-4 bottom-3 text-center text-ivory pointer-events-none">
                            <p className="font-serif text-base font-medium tracking-wide drop-shadow-sm truncate">
                              {template.coupleEn}
                            </p>
                            <p
                              title={template.venue}
                              className="text-[10px] text-ivory/85 mt-0.5 truncate"
                            >
                              {template.date} • {template.venue}
                            </p>
                          </div>
                        </>
                      ) : (
                        <TemplateArtwork template={template} compact />
                      )}
                    </div>

                    {/* Top Floating Badges — separated cleanly above the card body */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                      <span
                        className={`rounded-full bg-charcoal/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-medium text-ivory border border-white/15 truncate ${
                          isKh ? "font-khmer" : ""
                        }`}
                      >
                        {translateCategory(template.category, lang)}
                      </span>
                      {template.popular && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold text-charcoal shadow-xs">
                          <Sparkles className="h-2.5 w-2.5" />
                          {isKh ? "ពេញនិយម" : "Popular"}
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
                            className="inline-flex items-center gap-1 rounded-full bg-charcoal/95 px-3 py-1.5 text-[11px] font-semibold text-gold-light border border-gold/40 shadow-md hover:bg-charcoal"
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

                  {/* Card Info + Actions */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3
                          className={`text-base sm:text-lg font-semibold text-charcoal leading-snug truncate ${
                            isKh ? "font-khmer" : "font-serif"
                          }`}
                        >
                          {isKh ? template.khmerName : template.name}
                        </h3>
                        <p
                          className={`text-xs text-gold-dark mt-0.5 truncate ${
                            isKh ? "" : "font-khmer"
                          }`}
                        >
                          {isKh ? template.name : template.khmerName}
                        </p>
                      </div>
                      <span className="rounded-full border border-gold/30 bg-cream px-2.5 py-0.5 text-[10px] font-semibold text-charcoal/85 shrink-0 whitespace-nowrap">
                        {translateTierLabel(template.tier, lang)}
                      </span>
                    </div>

                    <p
                      className={`mt-2.5 text-xs text-muted leading-relaxed line-clamp-2 flex-1 ${
                        isKh ? "font-khmer" : ""
                      }`}
                    >
                      {isKh && template.descriptionKh
                        ? template.descriptionKh
                        : template.description}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link
                        href={`/preview/${previewSlug}`}
                        className="inline-flex items-center justify-center gap-1 rounded-full border border-charcoal/15 bg-cream px-2.5 py-2.5 text-[11px] font-semibold text-charcoal whitespace-nowrap transition-colors hover:border-gold hover:bg-cream-dark"
                      >
                        <Eye className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? "មើលគំរូ" : "Live Preview"}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleOrderNow(template)}
                        className={`inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-2.5 text-[11px] font-semibold whitespace-nowrap transition-all ${
                          isSelected
                            ? "bg-gold text-charcoal shadow-xs"
                            : "bg-charcoal text-ivory hover:bg-charcoal-soft"
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? "បញ្ជាទិញ" : "Order Now"}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Interactive Live Preview Modal */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 backdrop-blur-md p-4"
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
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-charcoal/85 text-ivory hover:bg-charcoal transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Left Live Invitation Artwork */}
              <div className="flex flex-col justify-center bg-cream-dark/50 p-5 sm:p-7">
                <div className="overflow-hidden rounded-[26px] border border-gold/35 shadow-lg">
                  <TemplateArtwork template={previewTemplate} />
                </div>
              </div>

              {/* Right Details & Actions */}
              <div className="flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-gold-dark border border-gold/25">
                    <span>{previewTemplate.category}</span>
                    <span>•</span>
                    <span>{previewTemplate.tier} Tier</span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal">
                    {previewTemplate.name}
                  </h3>
                  <p className="font-khmer text-sm text-gold-dark mt-0.5">
                    {previewTemplate.khmerName}
                  </p>
                  <p className="mt-3 text-sm text-muted leading-relaxed">
                    {previewTemplate.description}
                  </p>

                  {/* Included Interactive Modules */}
                  <div className="mt-6 space-y-2.5 border-t border-gold/20 pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Included in this interactive design
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 text-xs text-charcoal/85">
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <Calendar className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                        <span>Live Countdown</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                        <span>Google Maps</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <Heart className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                        <span>Digital RSVP</span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-cream p-2.5">
                        <QrCode className="h-3.5 w-3.5 text-gold-dark shrink-0" />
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
                    className="w-full rounded-full bg-charcoal py-3 text-sm font-semibold text-ivory shadow-sm hover:bg-charcoal-soft transition-colors"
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
