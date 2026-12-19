"use client";

import {
  ClipboardCheck,
  MapPin,
  Music,
  Images,
  Clock,
  QrCode,
  type LucideIcon,
} from "lucide-react";
import { KEY_FEATURES, type FeatureItem } from "@/data/landing-data";
import type { SiteLang } from "@/lib/i18n/translations";
import { Reveal } from "./Reveal";

const ICON_MAP: Record<FeatureItem["iconName"], LucideIcon> = {
  rsvp: ClipboardCheck,
  maps: MapPin,
  music: Music,
  gallery: Images,
  countdown: Clock,
  khqr: QrCode,
};

interface FeaturesSectionProps {
  lang?: SiteLang;
}

export function FeaturesSection({ lang = "kh" }: FeaturesSectionProps) {
  const isKh = lang === "kh";
  return (
    <section
      id="features"
      className="relative py-12 sm:py-16 bg-ivory/70 border-b border-gold/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <Reveal className="text-center max-w-2xl mx-auto">
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-bronze ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "មុខងារពិសេស • សម្រាប់ភ្ញៀវរបស់អ្នក" : "Thoughtful Features"}
          </span>
          <h2
            className={`mt-2.5 font-semibold text-emerald text-balance ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-[1.55]"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.5rem] leading-tight"
            }`}
          >
            {isKh ? (
              "អ្វីគ្រប់យ៉ាងដែលភ្ញៀវត្រូវការ រួមបញ្ចូលយ៉ាងស្រស់ស្អាត"
            ) : (
              <>
                Everything Your Guests Need,{" "}
                <span className="italic text-bronze">Beautifully Connected</span>
              </>
            )}
          </h2>
          <p
            className={`mt-3 text-[15px] sm:text-base text-muted text-pretty max-w-[38rem] mx-auto ${
              isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
            }`}
          >
            {isKh
              ? "រចនាឡើងស្របតាមប្រពៃណីអាពាហ៍ពិពាហ៍ខ្មែរ និងភាពងាយស្រួលទំនើប — ដំណើរការរលូនលើ iOS និង Android ដោយមិនបាច់ទាញយកកម្មវិធី។"
              : "Designed around Cambodian wedding traditions and modern convenience — every detail works smoothly on iOS and Android without downloading any app."}
          </p>
        </Reveal>

        {/* 6-Feature Grid — tighter vertical density & zero dead space */}
        <div className="mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {KEY_FEATURES.map((feature, index) => {
            const Icon = ICON_MAP[feature.iconName];
            return (
              <Reveal key={feature.id} delayMs={index * 45}>
                <div className="group h-full relative rounded-3xl border border-gold/25 bg-ivory p-5 sm:p-6 shadow-[0_6px_22px_rgba(21,63,53,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-[0_14px_34px_rgba(21,63,53,0.09)] flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cream border border-gold/30 text-emerald transition-colors duration-300 group-hover:bg-emerald group-hover:text-gold-light group-hover:border-emerald shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full bg-cream-dark/80 px-3 py-1 text-xs font-medium text-bronze border border-gold/25 ${
                        isKh ? "font-khmer" : ""
                      }`}
                    >
                      {isKh ? feature.highlightKh : feature.highlight}
                    </span>
                  </div>

                  <h3
                    className={`mt-4 font-semibold text-charcoal ${
                      isKh ? "font-khmer text-[17px] leading-snug" : "font-serif text-xl"
                    }`}
                  >
                    {isKh ? feature.khmerTitle : feature.title}
                  </h3>
                  <p
                    className={`text-xs font-medium text-bronze mt-0.5 ${
                      isKh ? "" : "font-khmer"
                    }`}
                  >
                    {isKh ? feature.title : feature.khmerTitle}
                  </p>
                  <p
                    className={`mt-2.5 text-[15px] text-muted flex-1 ${
                      isKh ? "font-khmer leading-[1.8]" : "leading-relaxed text-sm"
                    }`}
                  >
                    {isKh ? feature.descriptionKh : feature.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
