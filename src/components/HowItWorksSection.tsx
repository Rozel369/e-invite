"use client";

import { Palette, Send, Sparkles, CheckCircle2, RefreshCw } from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { Reveal } from "./Reveal";

interface HowItWorksSectionProps {
  onOpenOrder?: () => void;
  lang?: SiteLang;
}

const STEPS = [
  {
    num: "01",
    icon: Palette,
    titleKh: "ជ្រើសរើសគំរូ និងកញ្ចប់",
    titleEn: "Choose Template & Package",
    descKh:
      "មើលគំរូធៀបការសាកល្បងទាំង ៨ ហើយជ្រើសរើសកញ្ចប់ Basic, Premium ឬ VIP ដែលស័ក្តិសមនឹងពិធីរបស់អ្នក។",
    descEn:
      "Preview all 8 interactive templates and pick the Basic, Premium, or VIP package that fits your celebration.",
  },
  {
    num: "02",
    icon: Send,
    titleKh: "ផ្ញើព័ត៌មាន និងរូបថតតាម Telegram",
    titleEn: "Send Details & Photos via Telegram",
    descKh:
      "ផ្ញើឈ្មោះគូស្វាមីភរិយា ឈ្មោះមាតាបិតា កាលវិភាគ ទីតាំងផែនទី និងរូបថត Pre-Wedding ជាមួយប្រាក់កក់ ៥០%។",
    descEn:
      "Share couple & parents' names, ceremony schedule, map pin, pre-wedding photos, and your 50% deposit via Telegram.",
  },
  {
    num: "03",
    icon: Sparkles,
    titleKh: "ទទួលតំណភ្ជាប់ក្នុង ១២–២៤ ម៉ោង",
    titleEn: "Receive Your Link in 12–24 Hours",
    descKh:
      "ពិនិត្យ និងអនុម័តគំរូរួចរាល់ រួចទូទាត់ ៥០% ដែលនៅសល់ ដើម្បីចែករំលែកធៀបការជូនភ្ញៀវភ្លាមៗ។",
    descEn:
      "Review and approve your finished invitation, settle the remaining 50%, and share your link with guests instantly.",
  },
];

// TODO(owner): Confirm exact number of included revision rounds per package (Basic / Premium / VIP).
const WHAT_WE_NEED = [
  {
    kh: "ឈ្មោះកូនកំលោះ និងកូនក្រមុំ (ខ្មែរ & អង់គ្លេស) និងឈ្មោះមាតាបិតាទាំងសងខាង",
    en: "Groom & bride names (Khmer & English) plus both families' parents' names",
  },
  {
    kh: "ថ្ងៃរៀបការ (សុរិយគតិ និងចន្ទគតិ បើមាន) និងម៉ោងកម្មវិធីពិធីនីមួយៗ",
    en: "Wedding date (solar & optional Khmer lunar date) and ceremony timings",
  },
  {
    kh: "ឈ្មោះទីតាំង អាសយដ្ឋាន ឬតំណភ្ជាប់ Google Maps",
    en: "Venue name, address, or Google Maps pin link",
  },
  {
    kh: "រូបថត Pre-Wedding តន្ត្រី (Premium+) និងរូប KHQR (Premium+)",
    en: "Pre-wedding photos, preferred song & official KHQR card (Premium+)",
  },
];

export function HowItWorksSection({
  onOpenOrder,
  lang = "kh",
}: HowItWorksSectionProps) {
  const isKh = lang === "kh";

  return (
    <section
      id="how-it-works"
      className="relative py-12 sm:py-16 bg-cream"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <Reveal className="text-center max-w-2xl mx-auto">
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-bronze ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh
              ? "របៀបបញ្ជាទិញ • ងាយស្រួល ៣ ជំហាន"
              : "How It Works • 3 Simple Steps"}
          </span>
          <h2
            className={`mt-2.5 font-semibold text-emerald text-balance ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-[1.55]"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.45rem] leading-tight"
            }`}
          >
            {isKh ? (
              "រៀបចំធៀបការឌីជីថលយ៉ាងងាយស្រួល"
            ) : (
              <>
                From Selection to{" "}
                <span className="italic text-bronze">Ready-to-Share</span>
              </>
            )}
          </h2>
          <p
            className={`mt-3 text-[15px] sm:text-base text-muted text-pretty max-w-[36rem] mx-auto ${
              isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
            }`}
          >
            {isKh
              ? "ក្រុមការងាររបស់យើងជួយរៀបចំឱ្យរួចរាល់គ្រប់ជំហាន ដោយមិនចាំបាច់មានជំនាញបច្ចេកទេសឡើយ។"
              : "Our studio handles the setup end to end — no design or technical skills required."}
          </p>
        </Reveal>

        {/* 3 Steps — emerald icon tiles & bronze numerals */}
        <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.num} delayMs={idx * 55}>
                <div className="relative h-full rounded-3xl border border-gold/25 bg-ivory p-5 sm:p-6 shadow-[0_6px_22px_rgba(21,63,53,0.04)] flex flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald text-gold-light border border-gold/35 shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-serif text-3xl font-semibold text-bronze">
                      {step.num}
                    </span>
                  </div>

                  <h3
                    className={`mt-4 text-[17px] font-semibold text-charcoal leading-snug ${
                      isKh ? "font-khmer" : "font-serif text-xl"
                    }`}
                  >
                    {isKh ? step.titleKh : step.titleEn}
                  </h3>
                  <p
                    className={`mt-2 text-[15px] text-muted flex-1 ${
                      isKh ? "font-khmer leading-[1.8]" : "leading-relaxed text-sm"
                    }`}
                  >
                    {isKh ? step.descKh : step.descEn}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Checklist & Emerald Revision Policy Card (replaces off-brand charcoal) */}
        <Reveal className="mt-6" delayMs={100}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 rounded-3xl border border-gold/25 bg-ivory/95 p-5 sm:p-6">
              <h3
                className={`text-[17px] font-semibold text-emerald ${
                  isKh ? "font-khmer" : "font-serif text-xl"
                }`}
              >
                {isKh
                  ? "អ្វីដែលយើងត្រូវការពីគូស្វាមីភរិយា"
                  : "What We Need From You"}
              </h3>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WHAT_WE_NEED.map((item) => (
                  <li
                    key={item.en}
                    className="flex items-start gap-2.5 text-[15px] text-charcoal/90 leading-[1.72]"
                  >
                    <CheckCircle2 className="h-4.5 w-4.5 text-bronze shrink-0 mt-1" />
                    <span className={isKh ? "font-khmer text-sm sm:text-[15px] leading-[1.78]" : "text-sm"}>
                      {isKh ? item.kh : item.en}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 rounded-3xl border border-gold/40 bg-emerald text-ivory p-5 sm:p-6 flex flex-col justify-between shadow-[0_14px_34px_rgba(21,63,53,0.18)]">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/20 text-gold-light">
                  <RefreshCw className="h-4 w-4" />
                </div>
                <h3
                  className={`mt-3.5 text-[17px] font-semibold text-gold-light ${
                    isKh ? "font-khmer" : "font-serif text-xl"
                  }`}
                >
                  {isKh ? "ការកែសម្រួលមុនអនុម័ត" : "Revisions Before Approval"}
                </h3>
                <p
                  className={`mt-2 text-sm text-ivory/85 ${
                    isKh ? "font-khmer leading-[1.8]" : "leading-relaxed"
                  }`}
                >
                  {isKh
                    ? "អ្នកអាចពិនិត្យ និងស្នើសុំកែប្រែអត្ថបទ ម៉ោង ឬរូបភាពមុនពេលបោះពុម្ពផ្សាយ។ ចំនួនជុំកែសម្រួលលម្អិតនឹងត្រូវបញ្ជាក់តាម Telegram។"
                    : "Review your draft and request edits to text, timings, or photos before publishing. Included revision rounds are confirmed on Telegram."}
                </p>
              </div>

              {onOpenOrder && (
                <button
                  type="button"
                  onClick={onOpenOrder}
                  className="mt-5 inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-2.5 px-5 text-xs sm:text-sm font-semibold text-charcoal hover:brightness-105 transition-all"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh ? "ចាប់ផ្តើមបញ្ជាទិញឥឡូវនេះ" : "Start Your Order Now"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
