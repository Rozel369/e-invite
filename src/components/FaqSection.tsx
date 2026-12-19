"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/data/landing-data";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-20 sm:py-28">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="inline-block font-khmer text-xs font-semibold tracking-wider uppercase text-gold-dark">
            សំណួរដែលសួរញឹកញាប់ • FAQ
          </span>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight">
            Frequently Asked{" "}
            <span className="italic text-gold-dark">Questions</span>
          </h2>
        </motion.div>

        <div className="mt-12 space-y-3.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.question}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                  isOpen
                    ? "border-gold/50 bg-ivory shadow-[0_12px_28px_rgba(28,27,26,0.05)]"
                    : "border-gold/20 bg-ivory/70 hover:border-gold/40"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <div>
                    <p className="font-serif text-base sm:text-lg font-medium text-charcoal">
                      {item.question}
                    </p>
                    <p className="font-khmer text-xs text-gold-dark mt-0.5">
                      {item.khmerQuestion}
                    </p>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 text-gold-dark transition-transform duration-300 ${
                      isOpen ? "rotate-180 bg-charcoal text-gold-light border-charcoal" : "bg-cream"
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
                      transition={{ duration: 0.28, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-0 text-sm text-muted leading-relaxed border-t border-gold/15 space-y-2">
                        <p className="pt-4 font-khmer text-charcoal/85 text-[13px] leading-relaxed">
                          {item.khmerAnswer}
                        </p>
                        <p>{item.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
