"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { Reveal } from "./Reveal";

interface RecentShowcaseRailProps {
  lang?: SiteLang;
}

// Clearly labelled DEMO inspiration showcase (never presented as real clients).
// TODO(owner): Replace these demo entries with approved real client weddings & photos.
const DEMO_SHOWCASE_ITEMS = [
  {
    slug: "angkor-heritage",
    titleKh: "មរតកអង្គរ",
    titleEn: "Angkor Heritage",
    coupleKh: "សុវណ្ណ & បុប្ផា",
    coupleEn: "Sovann & Bopha",
    tier: "Premium",
    image: "/images/demo/couple-heritage.jpg",
  },
  {
    slug: "jardin-de-rose",
    titleKh: "សួនផ្កាកុលាប",
    titleEn: "Jardin de Rose",
    coupleKh: "ពិសិដ្ឋ & លក្ខិណា",
    coupleEn: "Piseth & Leakhena",
    tier: "Premium",
    image: "/images/demo/couple-garden.jpg",
  },
  {
    slug: "imperial-champagne",
    titleKh: "សាំប៉ាញរាជវង្ស",
    titleEn: "Imperial Champagne",
    coupleKh: "ចាន់ណារ៉ា & មាលា",
    coupleEn: "Channara & Mealea",
    tier: "VIP Custom",
    image: "/images/templates/imperial-champagne.jpg",
  },
  {
    slug: "golden-palace",
    titleKh: "វិមានមាស",
    titleEn: "Golden Palace",
    coupleKh: "កុសល & ដាលីស",
    coupleEn: "Kosal & Dalis",
    tier: "Premium",
    image: "/images/gallery/demo-bouquet.jpg",
  },
];

export function RecentShowcaseRail({ lang = "kh" }: RecentShowcaseRailProps) {
  const isKh = lang === "kh";

  return (
    <section
      aria-label={isKh ? "ធៀបការគំរូថ្មីៗ" : "Demo Invitation Showcase"}
      className="relative py-10 sm:py-12 bg-ivory/75 border-y border-gold/20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p
                className={`inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-bronze ${
                  isKh ? "font-khmer" : "uppercase"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {isKh
                    ? "ធៀបការគំរូថ្មីៗ • រូបភាពបង្ហាញគំរូ"
                    : "Recent Demo Invitations • Sample Gallery"}
                </span>
              </p>
              <h2
                className={`mt-1 text-xl sm:text-2xl font-semibold text-charcoal ${
                  isKh ? "font-khmer-display text-lg sm:text-xl leading-relaxed" : "font-serif"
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

        <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar lg:grid lg:grid-cols-4 lg:overflow-visible">
          {DEMO_SHOWCASE_ITEMS.map((item) => (
            <Link
              key={item.slug}
              href={`/preview/${item.slug}`}
              className="group relative min-w-[235px] sm:min-w-[260px] lg:min-w-0 snap-start overflow-hidden rounded-2xl border border-gold/25 bg-emerald shadow-[0_10px_28px_rgba(21,63,53,0.12)] aspect-[4/3] transition-transform duration-300 hover:-translate-y-1"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={`${item.titleEn} demo invitation inspiration`}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F2E27]/90 via-[#0F2E27]/25 to-transparent"
              />
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#0F2E27]/80 backdrop-blur-sm px-2.5 py-0.5 text-[12px] font-khmer text-gold-light border border-gold/35">
                  {isKh ? "គំរូ" : "Demo"}
                </span>
                <span className="rounded-full bg-gold px-2.5 py-0.5 text-[12px] font-semibold text-charcoal">
                  {item.tier}
                </span>
              </div>
              <div className="absolute inset-x-3.5 bottom-3 text-ivory">
                <p className="font-khmer text-[15px] font-semibold leading-snug">
                  {isKh ? item.coupleKh : item.coupleEn}
                </p>
                <p className="text-xs text-gold-light/95 mt-0.5 flex items-center justify-between gap-2">
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh ? item.titleKh : item.titleEn}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
