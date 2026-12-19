"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Heart, Pencil } from "lucide-react";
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
    <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-24 lg:pb-10 overflow-hidden">
      {/* Background Ambient Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[460px] w-[820px] rounded-full bg-radial from-gold/15 via-blush/20 to-transparent blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-radial from-gold/12 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            {/* Main Bilingual Headline — duplicate eyebrow pill removed */}
            <div
              className={
                editMode
                  ? "relative rounded-2xl border-2 border-dashed border-gold/60 bg-ivory/40 p-3 -mx-3 transition-all"
                  : ""
              }
            >
              {editMode && onEditHero && (
                <button
                  type="button"
                  onClick={onEditHero}
                  className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1 text-xs font-semibold text-gold-light shadow-sm hover:bg-emerald-soft"
                >
                  <Pencil className="h-3 w-3 text-gold" />
                  <span>Edit Hero Text</span>
                </button>
              )}

              <h1
                className={`font-semibold tracking-tight text-emerald text-balance ${
                  isKh
                    ? "font-khmer-display text-[1.95rem] sm:text-[2.45rem] lg:text-[2.75rem] leading-[1.48]"
                    : "font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.12]"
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

              {/* Balanced subcopy — zero orphan trailing words, fully translated in EN mode */}
              <p
                className={`mt-5 max-w-[36rem] mx-auto lg:mx-0 text-[15px] sm:text-[16.5px] text-muted text-pretty ${
                  isKh ? "font-khmer leading-[1.85]" : "leading-[1.7]"
                }`}
              >
                {isKh
                  ? "ចែករំលែកដំណឹងល្អយ៉ាងងាយស្រួល និងថ្លៃថ្នូរតាមរយៈ Telegram ឬ Messenger។ ភ្ជាប់មកជាមួយការបញ្ជាក់ RSVP, ផែនទី Google Maps, តន្ត្រីកំដរពិធី និង KHQR ចំណងដៃ។"
                  : siteSettings.hero_subtitle}
              </p>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
              <a
                href="#templates"
                className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-emerald px-8 py-3.5 text-sm font-semibold text-ivory shadow-[0_12px_28px_rgba(21,63,53,0.22)] transition-all duration-300 hover:bg-emerald-soft hover:-translate-y-0.5 min-h-[48px]"
              >
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "មើលគំរូធៀបការ" : "Explore Templates"}
                </span>
                <ArrowRight className="h-4 w-4 text-gold-light transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <Link
                href="/preview/angkor-heritage"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald/25 bg-ivory/95 px-7 py-3.5 text-sm font-semibold text-emerald transition-all duration-300 hover:border-gold hover:bg-cream-dark/60 min-h-[48px]"
              >
                <Heart className="h-4 w-4 text-bronze" />
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "សាកល្បងគំរូផ្ទាល់" : "Try Live Preview"}
                </span>
              </Link>
            </div>

            {/* Trust Highlights — bronze text token & crisp >=12px labels */}
            <div className="mt-7 pt-5 border-t border-gold/25 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm">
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
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                    <Check className="h-3 w-3" />
                  </span>
                  <span
                    className={`font-medium text-charcoal/90 ${
                      isKh ? "font-khmer" : ""
                    }`}
                  >
                    {badge}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Interactive Smartphone Column — badges + caption kept above the fold at 959px */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <PhoneMockup lang={lang} />
            <p
              className={`mt-1.5 text-center text-xs text-muted ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {isKh
                ? "គំរូអន្តរកម្ម — ចុចប៊ូតុងខាងក្រោមក្នុងទូរស័ព្ទដើម្បីសាកល្បង"
                : "Interactive preview — tap the tabs inside the phone to explore"}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
