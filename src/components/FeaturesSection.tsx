"use client";

import { motion } from "framer-motion";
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
      className="relative py-20 sm:py-28 bg-ivory/70 border-y border-gold/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto"
        >
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-gold-dark ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "មុខងារពិសេស • សម្រាប់ភ្ញៀវរបស់អ្នក" : "Thoughtful Features"}
          </span>
          <h2
            className={`mt-3 font-semibold text-charcoal leading-tight ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-relaxed"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.6rem]"
            }`}
          >
            {isKh ? (
              "អ្វីគ្រប់យ៉ាងដែលភ្ញៀវត្រូវការ រួមបញ្ចូលយ៉ាងស្រស់ស្អាត"
            ) : (
              <>
                Everything Your Guests Need,{" "}
                <span className="italic text-gold-dark">Beautifully Connected</span>
              </>
            )}
          </h2>
          <p
            className={`mt-4 text-sm sm:text-base text-muted leading-relaxed ${
              isKh ? "font-khmer" : ""
            }`}
          >
            {isKh
              ? "រចនាឡើងស្របតាមប្រពៃណីអាពាហ៍ពិពាហ៍ខ្មែរ និងភាពងាយស្រួលទំនើប — ដំណើរការរលូនលើ iOS និង Android ដោយមិនបាច់ទាញយកកម្មវិធី។"
              : "Designed around Cambodian wedding traditions and modern convenience — every detail works smoothly on iOS and Android without downloading any app."}
          </p>
        </motion.div>

        {/* 6-Feature Grid */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {KEY_FEATURES.map((feature, index) => {
            const Icon = ICON_MAP[feature.iconName];
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.07 }}
                className="group relative rounded-3xl border border-gold/20 bg-ivory p-7 shadow-[0_8px_28px_rgba(28,27,26,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_18px_42px_rgba(198,161,91,0.14)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream border border-gold/30 text-gold-dark transition-colors duration-300 group-hover:bg-charcoal group-hover:text-gold-light group-hover:border-charcoal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full bg-cream-dark/80 px-3 py-1 text-[11px] font-medium text-gold-dark border border-gold/20 ${
                      isKh ? "font-khmer" : ""
                    }`}
                  >
                    {isKh ? feature.highlightKh : feature.highlight}
                  </span>
                </div>

                <h3
                  className={`mt-6 font-semibold text-charcoal ${
                    isKh ? "font-khmer text-lg" : "font-serif text-xl"
                  }`}
                >
                  {isKh ? feature.khmerTitle : feature.title}
                </h3>
                <p
                  className={`text-xs font-medium text-gold-dark mt-1 ${
                    isKh ? "" : "font-khmer"
                  }`}
                >
                  {isKh ? feature.title : feature.khmerTitle}
                </p>
                <p
                  className={`mt-3 text-sm text-muted leading-relaxed ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {isKh ? feature.descriptionKh : feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
