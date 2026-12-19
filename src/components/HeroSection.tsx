"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Check, Heart, Pencil } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { SiteLang } from "@/lib/i18n/translations";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { PhoneMockup } from "./PhoneMockup";

interface HeroSectionProps {
  siteSettings: SiteSettingsRow;
  editMode?: boolean;
  onEditHero?: () => void;
  lang?: SiteLang;
}

export function HeroSection({
  siteSettings,
  editMode = false,
  onEditHero,
  lang = "kh",
}: HeroSectionProps) {
  const isKh = lang === "kh";
  const titleParts = siteSettings.hero_title.split(",");
  const mainHeadline = titleParts[0] || siteSettings.hero_title;
  const accentHeadline =
    titleParts.length > 1 ? titleParts.slice(1).join(",").trim() : null;
  return (
    <section className="relative pt-28 pb-20 sm:pt-36 sm:pb-28 overflow-hidden">
      {/* Background Ambient Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[540px] w-[880px] rounded-full bg-radial from-gold/15 via-blush/25 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-radial from-gold/12 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            {/* Bilingual Luxury Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-ivory/90 px-4 py-1.5 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
              <span className="font-khmer text-xs font-medium text-emerald">
                {BRAND.khmerName} • សិរីមង្គលអាពាហ៍ពិពាហ៍
              </span>
              <span className="h-1 w-1 rounded-full bg-gold" />
              <span className="text-xs font-semibold tracking-wide text-emerald">
                {BRAND.name} • {BRAND.taglineEn}
              </span>
            </div>

            {/* Khmer Ceremonial Display Line (shown above English H1 only to avoid duplicating Khmer H1) */}
            {!isKh && (
              <p className="mt-6 font-khmer-display text-lg sm:text-xl text-gold-dark tracking-wide leading-relaxed">
                ធៀបការឌីជីថលប្រណីត សម្រាប់ថ្ងៃសិរីមង្គលរបស់អ្នក
              </p>
            )}

            {/* Main English Luxury Serif Headline */}
            <div
              className={
                editMode
                  ? "relative mt-3 rounded-2xl border-2 border-dashed border-gold/60 bg-ivory/40 p-3 -mx-3 transition-all"
                  : ""
              }
            >
              {editMode && onEditHero && (
                <button
                  type="button"
                  onClick={onEditHero}
                  className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1 text-[11px] font-semibold text-gold-light shadow-sm hover:bg-emerald-soft"
                >
                  <Pencil className="h-3 w-3 text-gold" />
                  <span>Edit Hero Text</span>
                </button>
              )}

              <h1
                className={`mt-3 font-semibold tracking-tight text-charcoal ${
                  isKh
                    ? "font-khmer-display text-3xl sm:text-4xl lg:text-[2.9rem] leading-[1.45]"
                    : "font-serif text-4xl sm:text-5xl lg:text-[3.65rem] leading-[1.12]"
                }`}
              >
                {isKh ? (
                  <>
                    ធៀបការឌីជីថលប្រណីត{" "}
                    <span className="text-gold-gradient">
                      សម្រាប់ថ្ងៃសិរីមង្គលរបស់អ្នក
                    </span>
                  </>
                ) : (
                  <>
                    {mainHeadline}
                    {accentHeadline && (
                      <>
                        ,{" "}
                        <span className="italic text-gold-gradient">
                          {accentHeadline}
                        </span>
                      </>
                    )}
                  </>
                )}
              </h1>

              {/* Properly spaced two-sentence Khmer subcopy (or English when toggled) */}
              <p
                className={`mt-6 max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg text-muted leading-relaxed ${
                  isKh ? "font-khmer" : ""
                }`}
              >
                {isKh
                  ? "ចែករំលែកដំណឹងល្អយ៉ាងងាយស្រួល និងថ្លៃថ្នូរតាមរយៈ Telegram ឬ Messenger។ ភ្ជាប់មកជាមួយការបញ្ជាក់ RSVP, ផែនទី Google Maps, តន្ត្រីកំដរពិធី និង KHQR ចំណងដៃ (កញ្ចប់ Premium ឡើងទៅ)។"
                  : siteSettings.hero_subtitle}
              </p>
            </div>
            {!isKh && (
              <p className="mt-2 max-w-xl mx-auto lg:mx-0 font-khmer text-sm text-muted/90 leading-relaxed">
                ចែករំលែកដំណឹងល្អយ៉ាងងាយស្រួលតាម Telegram ឬ Messenger។ ភ្ជាប់មកជាមួយ RSVP,
                Google Maps និង KHQR ចំណងដៃ (Premium+)។
              </p>
            )}

            {/* Primary & Secondary CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="#templates"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-emerald px-8 py-4 text-sm font-semibold text-ivory shadow-[0_14px_32px_rgba(21,63,53,0.22)] transition-all duration-300 hover:bg-emerald-soft hover:-translate-y-0.5"
              >
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "មើលគំរូធៀបការ" : "Explore Templates"}
                </span>
                <ArrowRight className="h-4 w-4 text-gold-light transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link
                href="/preview/angkor-heritage"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-gold/45 bg-ivory/90 px-7 py-4 text-sm font-semibold text-charcoal transition-all duration-300 hover:border-gold hover:bg-cream-dark/70"
              >
                <Heart className="h-4 w-4 text-gold-dark" />
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "សាកល្បងគំរូផ្ទាល់" : "Try Live Preview"}
                </span>
              </Link>
            </div>

            {/* Trust Highlights */}
            <div className="mt-10 pt-7 border-t border-gold/20 flex flex-wrap items-center justify-center lg:justify-start gap-x-7 gap-y-3 text-xs sm:text-sm text-muted">
              {(isKh
                ? [
                    "រួចរាល់ក្នុង ១២–២៤ ម៉ោង",
                    "ពុម្ពអក្សរខ្មែរ & អង់គ្លេស",
                    "KHQR & តន្ត្រី (Premium+)",
                  ]
                : [
                    "Ready in 12–24 Hours",
                    "Khmer & English Fonts",
                    "KHQR & Music (Premium+)",
                  ]
              ).map((badge) => (
                <div key={badge} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                    <Check className="h-3 w-3" />
                  </span>
                  <span
                    className={`font-medium text-charcoal/85 ${
                      isKh ? "font-khmer" : ""
                    }`}
                  >
                    {badge}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Smartphone Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <PhoneMockup />
            <p className="mt-2 text-center text-xs text-muted">
              Interactive preview — tap the tabs inside the phone to explore
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
