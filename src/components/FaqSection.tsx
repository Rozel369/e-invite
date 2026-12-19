"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { FAQ_ITEMS } from "@/data/landing-data";
import { Reveal } from "./Reveal";

interface FaqSectionProps {
  lang?: SiteLang;
}

export function FaqSection({ lang = "kh" }: FaqSectionProps) {
  const isKh = lang === "kh";
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-12 sm:py-16 bg-cream">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <Reveal className="text-center">
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-bronze ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "សំណួរដែលសួរញឹកញាប់" : "Frequently Asked Questions"}
          </span>
          <h2
            className={`mt-2.5 font-semibold text-emerald text-balance ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-[1.55]"
                : "font-serif text-3xl sm:text-4xl leading-tight"
            }`}
          >
            {isKh ? (
              "សំណួរ និងចម្លើយ"
            ) : (
              <>
                Frequently Asked{" "}
                <span className="italic text-bronze">Questions</span>
              </>
            )}
          </h2>
        </Reveal>

        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Reveal key={item.question} delayMs={idx * 40}>
                <div
                  className={`overflow-hidden rounded-2xl border transition-colors duration-250 ${
                    isOpen
                      ? "border-gold/55 bg-ivory shadow-[0_10px_24px_rgba(21,63,53,0.06)]"
                      : "border-gold/25 bg-ivory/80 hover:border-gold/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left"
                  >
                    <div>
                      <p
                        className={`font-medium text-charcoal ${
                          isKh
                            ? "font-khmer text-[15px] sm:text-base font-semibold leading-snug"
                            : "font-serif text-base sm:text-lg"
                        }`}
                      >
                        {isKh ? item.khmerQuestion : item.question}
                      </p>
                      <p
                        className={`text-xs font-medium text-bronze mt-1 ${
                          isKh ? "" : "font-khmer"
                        }`}
                      >
                        {isKh ? item.question : item.khmerQuestion}
                      </p>
                    </div>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/35 text-emerald transition-transform duration-300 ${
                        isOpen
                          ? "rotate-180 bg-emerald text-gold-light border-emerald"
                          : "bg-cream"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-4 pt-0 text-sm sm:text-[15px] text-muted border-t border-gold/15">
                          <p
                            className={`pt-3.5 ${
                              isKh
                                ? "font-khmer text-charcoal/85 text-[15px] leading-[1.82]"
                                : "leading-relaxed"
                            }`}
                          >
                            {isKh ? item.khmerAnswer : item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
