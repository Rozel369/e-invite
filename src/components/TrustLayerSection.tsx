"use client";

import { ShieldCheck, Clock, Send, Sparkles } from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";
import { Reveal } from "./Reveal";

export interface ClientTestimonial {
  id: string;
  coupleKh: string;
  coupleEn: string;
  packageName: string;
  quoteKh: string;
  quoteEn: string;
  photoUrl?: string;
}

// TODO(owner): Fill in real delivered count (e.g. 120) once verified. Remains hidden while null.
const DELIVERED_INVITATIONS_COUNT: number | null = null;

// TODO(owner): Add real, permissioned client testimonials (with couple photo + names + package).
// Remains hidden until populated so fake testimonials are never displayed.
const CLIENT_TESTIMONIALS: ClientTestimonial[] = [];

// TODO(owner): Confirm typical Telegram response time window before launching ads.
const TELEGRAM_RESPONSE_KH = "ឆ្លើយតបលឿនតាម Telegram • ១៥–៣០ នាទី (ម៉ោងធ្វើការ)";
const TELEGRAM_RESPONSE_EN = "Fast Telegram replies • 15–30 min (business hours)";

const SUPPORTED_BANKS = [
  { code: "KHQR", label: "Bakong KHQR", accent: "#C8102E" },
  { code: "ABA", label: "ABA Bank", accent: "#005E7C" },
  { code: "ACLEDA", label: "ACLEDA", accent: "#183B66" },
  { code: "Wing", label: "Wing Bank", accent: "#88B92E" },
];

interface TrustLayerSectionProps {
  telegramUsername?: string | null;
  lang?: SiteLang;
}

export function TrustLayerSection({
  telegramUsername,
  lang = "kh",
}: TrustLayerSectionProps) {
  const isKh = lang === "kh";
  const handle =
    (telegramUsername || DEFAULT_TELEGRAM_HANDLE).trim().replace(/^@/, "") ||
    DEFAULT_TELEGRAM_HANDLE;

  return (
    <section
      aria-label={isKh ? "ទំនុកចិត្ត និងការទូទាត់" : "Trust and Supported Payments"}
      className="relative py-10 sm:py-12 bg-cream"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        <Reveal>
          {/* Compact Always-Visible Payment Rails + Response-Time Trust Strip */}
          <div className="rounded-3xl border border-gold/25 bg-ivory/90 px-5 py-5 sm:px-7 sm:py-6 shadow-[0_8px_24px_rgba(21,63,53,0.04)] flex flex-col lg:flex-row items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald text-gold-light">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p
                  className={`text-sm sm:text-[15px] font-semibold text-charcoal ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {isKh
                    ? "ទទួលការទូទាត់ KHQR ដោយសុវត្ថិភាព • គ្មានកម្រៃជើងសារ"
                    : "Direct KHQR Payments • Zero Gift Commission"}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cream border border-gold/25 px-3 py-1 font-medium text-emerald">
                    <Clock className="h-3.5 w-3.5 text-bronze shrink-0" />
                    <span className={isKh ? "font-khmer" : ""}>
                      {isKh ? TELEGRAM_RESPONSE_KH : TELEGRAM_RESPONSE_EN}
                    </span>
                  </span>
                  {DELIVERED_INVITATIONS_COUNT !== null && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-3 py-1 font-semibold text-emerald">
                      <Sparkles className="h-3.5 w-3.5 text-bronze shrink-0" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh
                          ? `បានរៀបចំ ${DELIVERED_INVITATIONS_COUNT}+ គូស្នេហ៍`
                          : `${DELIVERED_INVITATIONS_COUNT}+ Couples Delivered`}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Supported Bank / KHQR Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUPPORTED_BANKS.map((bank) => (
                <span
                  key={bank.code}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-cream px-3.5 py-2 text-xs font-semibold text-charcoal"
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: bank.accent }}
                    className="h-2 w-2 rounded-full shrink-0"
                  />
                  <span>{bank.label}</span>
                </span>
              ))}
              <a
                href={`https://t.me/${handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft transition-colors"
              >
                <Send className="h-3.5 w-3.5 text-gold-light" />
                <span>@{handle}</span>
              </a>
            </div>
          </div>
        </Reveal>

        {/* Owner-supplied Testimonials Grid (hidden until real content is added) */}
        {CLIENT_TESTIMONIALS.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CLIENT_TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl border border-gold/25 bg-ivory p-6 shadow-[0_8px_24px_rgba(21,63,53,0.04)] flex flex-col justify-between gap-4"
              >
                <p
                  className={`text-[15px] text-charcoal/90 leading-[1.82] ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  “{isKh ? item.quoteKh : item.quoteEn}”
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-gold/15">
                  {item.photoUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.photoUrl}
                      alt={item.coupleEn}
                      className="h-11 w-11 rounded-full object-cover border border-gold/40"
                    />
                  )}
                  <div>
                    <p
                      className={`text-sm font-semibold text-charcoal ${
                        isKh ? "font-khmer" : "font-serif"
                      }`}
                    >
                      {isKh ? item.coupleKh : item.coupleEn}
                    </p>
                    <p className="text-xs font-medium text-bronze">
                      {item.packageName}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
