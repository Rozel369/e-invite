"use client";

import { motion } from "framer-motion";
import { Palette, Send, Sparkles, CheckCircle2, RefreshCw } from "lucide-react";

interface HowItWorksSectionProps {
  onOpenOrder?: () => void;
  lang?: "kh" | "en";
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
      className="relative py-20 sm:py-28 bg-cream border-b border-gold/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading */}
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
            {isKh
              ? "របៀបបញ្ជាទិញ • ងាយស្រួល ៣ ជំហាន"
              : "How It Works • 3 Simple Steps"}
          </span>
          <h2
            className={`mt-3 text-3xl sm:text-4xl lg:text-[2.5rem] font-semibold text-charcoal leading-tight ${
              isKh ? "font-khmer-display text-2xl sm:text-3xl leading-relaxed" : "font-serif"
            }`}
          >
            {isKh ? (
              "រៀបចំធៀបការឌីជីថលយ៉ាងងាយស្រួល"
            ) : (
              <>
                From Selection to{" "}
                <span className="italic text-gold-dark">Ready-to-Share</span>
              </>
            )}
          </h2>
          <p className={`mt-3 text-sm sm:text-base text-muted leading-relaxed ${isKh ? "font-khmer" : ""}`}>
            {isKh
              ? "ក្រុមការងាររបស់យើងជួយរៀបចំឱ្យរួចរាល់គ្រប់ជំហាន ដោយមិនចាំបាច់មានជំនាញបច្ចេកទេសឡើយ។"
              : "Our studio handles the setup end to end — no design or technical skills required."}
          </p>
        </motion.div>

        {/* 3 Steps */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative rounded-3xl border border-gold/25 bg-ivory p-7 shadow-[0_8px_28px_rgba(28,27,26,0.03)] flex flex-col"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal text-gold-light border border-gold/30">
                    <Icon className="h-5 w-5 text-gold" />
                  </div>
                  <span className="font-serif text-3xl font-semibold text-gold/50">
                    {step.num}
                  </span>
                </div>

                <h3
                  className={`mt-6 text-lg font-semibold text-charcoal ${
                    isKh ? "font-khmer" : "font-serif text-xl"
                  }`}
                >
                  {isKh ? step.titleKh : step.titleEn}
                </h3>
                <p
                  className={`mt-2.5 text-sm text-muted leading-relaxed flex-1 ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {isKh ? step.descKh : step.descEn}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Checklist & Revision Policy Card */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-3xl border border-gold/25 bg-ivory/90 p-6 sm:p-8">
            <h3
              className={`text-lg font-semibold text-charcoal ${
                isKh ? "font-khmer" : "font-serif text-xl"
              }`}
            >
              {isKh
                ? "អ្វីដែលយើងត្រូវការពីគូស្វាមីភរិយា"
                : "What We Need From You"}
            </h3>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {WHAT_WE_NEED.map((item) => (
                <li
                  key={item.en}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal/85 leading-relaxed"
                >
                  <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh ? item.kh : item.en}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 rounded-3xl border border-gold/35 bg-charcoal text-ivory p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/20 text-gold-light">
                <RefreshCw className="h-4 w-4" />
              </div>
              <h3
                className={`mt-4 text-lg font-semibold text-gold-light ${
                  isKh ? "font-khmer" : "font-serif text-xl"
                }`}
              >
                {isKh ? "ការកែសម្រួលមុនអនុម័ត" : "Revisions Before Approval"}
              </h3>
              <p
                className={`mt-2 text-xs sm:text-sm text-ivory/75 leading-relaxed ${
                  isKh ? "font-khmer" : ""
                }`}
              >
                {isKh
                  ? "អ្នកអាចពិនិត្យ និងស្នើសុំកែប្រែអត្ថបទ ម៉ោង ឬរូបភាពមុនពេលបោះពុម្ពផ្សាយ។ ចំនួនជុំកែសម្រួលលម្អិតនឹងត្រូវបញ្ជាក់តាម Telegram មុនពេលចាប់ផ្តើម។"
                  : "Review your draft and request edits to text, timings, or photos before publishing. Included revision rounds are confirmed with you on Telegram before work begins."}
              </p>
            </div>

            {onOpenOrder && (
              <button
                type="button"
                onClick={onOpenOrder}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3 px-5 text-xs font-semibold text-charcoal hover:brightness-105 transition-all"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "ចាប់ផ្តើមបញ្ជាទិញឥឡូវនេះ" : "Start Your Order Now"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
