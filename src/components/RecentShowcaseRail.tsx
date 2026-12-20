"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, MapPin } from "lucide-react";
import { getCanonicalTemplateKhName, type SiteLang } from "@/lib/i18n/translations";
import { Reveal } from "./Reveal";

interface RecentShowcaseRailProps {
  lang?: SiteLang;
}

// Clearly labelled DEMO editorial lookbook (never presented as real clients).
// TODO(owner): Replace these demo entries with approved real client weddings & photos.
const DEMO_LOOKBOOK_ITEMS = [
  {
    slug: "angkor-heritage",
    titleEn: "Angkor Heritage",
    coupleKh: "សុវណ្ណ & បុប្ផា",
    coupleEn: "Sovann & Bopha",
    venueEn: "Chroy Changvar Grand Hall (Sample)",
    venueKh: "សាលធំជ្រោយចង្វារ (គំរូ)",
    tier: "Premium",
    image: "/images/demo/couple-heritage.jpg",
    spanClass: "lg:col-span-5 lg:row-span-2 aspect-[4/3] lg:aspect-auto lg:min-h-[430px]",
  },
  {
    slug: "jardin-de-rose",
    titleEn: "Jardin de Rose",
    coupleKh: "ពិសិដ្ឋ & លក្ខិណា",
    coupleEn: "Piseth & Leakhena",
    venueEn: "Sofitel Phnom Penh (Sample)",
    venueKh: "សណ្ឋាគារសូហ្វីតែល ភ្នំពេញ (គំរូ)",
    tier: "Premium",
    image: "/images/demo/couple-garden.jpg",
    spanClass: "lg:col-span-7 aspect-[16/9] lg:aspect-[16/7]",
  },
  {
    slug: "imperial-champagne",
    titleEn: "Imperial Champagne",
    coupleKh: "ចាន់ណារ៉ា & មាលា",
    coupleEn: "Channara & Mealea",
    venueEn: "Sen Sok Grand Hall (Sample)",
    venueKh: "មជ្ឈមណ្ឌលសែនសុខ (គំរូ)",
    tier: "VIP Custom",
    image: "/images/templates/imperial-champagne.jpg",
    spanClass: "lg:col-span-4 aspect-[4/3] lg:aspect-[4/3]",
  },
  {
    slug: "golden-palace",
    titleEn: "Golden Palace",
    coupleKh: "កុសល & ដាលីស",
    coupleEn: "Kosal & Dalis",
    venueEn: "Garden City Hotel (Sample)",
    venueKh: "សណ្ឋាគារ Garden City (គំរូ)",
    tier: "Premium",
    image: "/images/gallery/demo-bouquet.jpg",
    spanClass: "lg:col-span-3 aspect-[4/3] lg:aspect-auto",
  },
];

export function RecentShowcaseRail({ lang = "kh" }: RecentShowcaseRailProps) {
  const isKh = lang === "kh";

  return (
    <section
      aria-label={isKh ? "ទស្សនាវដ្តីគំរូធៀបការ" : "Demo Lookbook Showcase"}
      className="relative py-12 sm:py-16 bg-ivory/75 border-y border-gold/20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <p
                className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-bronze ${
                  isKh ? "font-khmer" : "uppercase"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isKh
                    ? "ទស្សនាវដ្តីគំរូ • រូបភាពបង្ហាញគំរូ"
                    : "Editorial Lookbook • Demo Samples"}
                </span>
              </p>
              <h2
                className={`mt-1.5 font-semibold text-emerald ${
                  isKh ? "kh-section-title" : "en-section-title"
                }`}
              >
                {isKh
                  ? "ស្ទីលរៀបការពេញនិយមសម្រាប់គូស្នេហ៍កម្ពុជា"
                  : "Signature Inspiration for Modern Cambodian Couples"}
              </h2>
            </div>

            <a
              href="#templates"
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald hover:text-bronze transition-colors shrink-0 ${
                isKh ? "font-khmer" : ""
              }`}
            >
              <span>{isKh ? "មើលគំរូទាំង ៨" : "View all 8 templates"}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>

        {/* Asymmetric Editorial Lookbook Grid on Desktop, Horizontal Snap Scroll on Mobile */}
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar lg:grid lg:grid-cols-12 lg:gap-5 lg:overflow-visible">
          {DEMO_LOOKBOOK_ITEMS.map((item) => {
            const titleKh = getCanonicalTemplateKhName(item.slug, item.titleEn);
            const isVip = item.tier === "VIP Custom";
            return (
              <Link
                key={item.slug}
                href={`/preview/${item.slug}`}
                className={`group relative min-w-[260px] sm:min-w-[300px] lg:min-w-0 snap-start overflow-hidden rounded-3xl border bg-emerald shadow-[0_12px_32px_rgba(21,63,53,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(21,63,53,0.20)] ${
                  isVip ? "border-gold/65" : "border-gold/25"
                } ${item.spanClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={`${item.titleEn} demo invitation lookbook sample`}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0F2E27]/92 via-[#0F2E27]/28 to-[#0F2E27]/20"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0F2E27]/88 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-khmer text-gold-light border border-gold/40">
                    រូបភាពគំរូ / Demo
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                      isVip
                        ? "bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal"
                        : "bg-gold text-charcoal"
                    }`}
                  >
                    {item.tier}
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 text-ivory">
                  <p className="font-khmer text-base sm:text-lg font-semibold leading-snug">
                    {isKh ? item.coupleKh : item.coupleEn}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ivory/85">
                    <MapPin className="h-3 w-3 text-gold-light shrink-0" />
                    <span className={`truncate ${isKh ? "font-khmer" : ""}`}>
                      {isKh ? item.venueKh : item.venueEn}
                    </span>
                  </p>
                  <p className="text-xs text-gold-light mt-1.5 flex items-center justify-between gap-2 border-t border-gold/25 pt-1.5">
                    <span className={isKh ? "font-khmer font-medium" : "font-medium"}>
                      {isKh ? titleKh : item.titleEn}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
