"use client";

import { Sparkles, Send } from "lucide-react";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";
import { Reveal } from "./Reveal";

interface ClosingCtaSectionProps {
  telegramUsername?: string | null;
  onOpenOrder: () => void;
  lang?: "kh" | "en";
}

export function ClosingCtaSection({
  telegramUsername,
  onOpenOrder,
  lang = "kh",
}: ClosingCtaSectionProps) {
  const isKh = lang === "kh";
  const handle =
    (telegramUsername || DEFAULT_TELEGRAM_HANDLE).trim().replace(/^@/, "") ||
    DEFAULT_TELEGRAM_HANDLE;

  return (
    <section className="relative py-12 sm:py-16 bg-cream">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] border border-gold/45 bg-emerald px-6 py-10 sm:px-12 sm:py-13 text-center text-ivory shadow-[0_22px_56px_rgba(21,63,53,0.24)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[500px] rounded-full bg-radial from-gold/25 via-gold/10 to-transparent blur-3xl"
            />

            <div className="relative z-10 max-w-2xl mx-auto">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-white/8 px-4 py-1.5 text-xs font-semibold text-gold-light ${
                  isKh ? "font-khmer" : ""
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                <span>
                  {isKh
                    ? "រួចរាល់ក្នុង ១២–២៤ ម៉ោង • កក់ ៥០%"
                    : "Ready in 12–24 Hours • 50% Deposit"}
                </span>
              </span>

              <h2
                className={`mt-4 font-semibold text-ivory text-balance ${
                  isKh
                    ? "font-khmer-display text-2xl sm:text-3xl leading-[1.55]"
                    : "font-serif text-3xl sm:text-4xl lg:text-[2.5rem] leading-tight"
                }`}
              >
                {isKh
                  ? "ត្រៀមខ្លួនបង្កើតធៀបការឌីជីថលរបស់អ្នកហើយឬនៅ?"
                  : "Ready to Craft Your Wedding E-Invitation?"}
              </h2>

              <p
                className={`mt-3 text-[15px] sm:text-base text-ivory/85 max-w-[33rem] mx-auto text-pretty ${
                  isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
                }`}
              >
                {isKh
                  ? "បំពេញទម្រង់បញ្ជាទិញរហ័ស ដើម្បីកត់ត្រាព័ត៌មាន ឬផ្ញើសារសួរព័ត៌មានផ្ទាល់តាម Telegram។"
                  : "Submit the quick order form to reserve your design, or message our team directly on Telegram."}
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={onOpenOrder}
                  className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-8 py-3.5 text-sm font-semibold text-charcoal shadow-[0_12px_28px_rgba(200,163,92,0.3)] hover:brightness-105 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh ? "បញ្ជាទិញឥឡូវនេះ" : "Order Now"}
                  </span>
                </button>

                <a
                  href={`https://t.me/${handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full border border-gold/45 bg-white/8 px-7 py-3.5 text-sm font-semibold text-gold-light hover:bg-white/14 transition-colors"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {isKh
                      ? `សួរតាម Telegram (@${handle})`
                      : `Chat on Telegram (@${handle})`}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
