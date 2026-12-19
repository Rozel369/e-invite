"use client";

import { motion } from "framer-motion";
import { Sparkles, Send } from "lucide-react";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";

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
    <section className="relative py-20 sm:py-24 bg-cream border-t border-gold/15">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[36px] border border-gold/35 bg-charcoal px-7 py-12 sm:px-14 sm:py-16 text-center text-ivory shadow-[0_28px_70px_rgba(28,27,26,0.22)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-[520px] rounded-full bg-radial from-gold/25 via-gold/10 to-transparent blur-3xl"
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-white/5 px-4 py-1.5 text-[11px] font-semibold text-gold-light ${
                isKh ? "font-khmer" : ""
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span>
                {isKh
                  ? "រួចរាល់ក្នុង ១២–២៤ ម៉ោង • កក់ ៥០%"
                  : "Ready in 12–24 Hours • 50% Deposit"}
              </span>
            </span>

            <h2
              className={`mt-5 font-semibold leading-tight text-ivory ${
                isKh
                  ? "font-khmer-display text-2xl sm:text-3xl leading-relaxed"
                  : "font-serif text-3xl sm:text-4xl lg:text-[2.6rem]"
              }`}
            >
              {isKh
                ? "ត្រៀមខ្លួនបង្កើតធៀបការឌីជីថលរបស់អ្នកហើយឬនៅ?"
                : "Ready to Craft Your Wedding E-Invitation?"}
            </h2>

            <p
              className={`mt-4 text-sm sm:text-base text-ivory/75 leading-relaxed ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {isKh
                ? "បំពេញទម្រង់បញ្ជាទិញរហ័ស ដើម្បីកត់ត្រាព័ត៌មាន ឬផ្ញើសារសួរព័ត៌មានដោយផ្ទាល់មកកាន់ក្រុមការងារតាម Telegram។"
                : "Submit the quick order form to reserve your design, or message our team directly on Telegram if you have any questions."}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onOpenOrder}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-8 py-4 text-sm font-semibold text-charcoal shadow-[0_14px_30px_rgba(198,161,91,0.3)] hover:brightness-105 transition-all"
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
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-gold/40 bg-white/5 px-7 py-4 text-sm font-semibold text-gold-light hover:bg-white/10 transition-colors"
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
        </motion.div>
      </div>
    </section>
  );
}
