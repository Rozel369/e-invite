"use client";

import { ShieldCheck, Clock, Send, Sparkles, QrCode, MapPin, Calendar } from "lucide-react";
import type { SiteLang } from "@/lib/i18n/translations";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";
import { Reveal } from "./Reveal";

export interface ClientTestimonial {
  id: string;
  coupleKh: string;
  coupleEn: string;
  districtKh: string;
  districtEn: string;
  weddingMonthKh: string;
  weddingMonthEn: string;
  packageName: "Basic" | "Premium" | "VIP Custom";
  quoteKh: string;
  quoteEn: string;
  photoUrl?: string;
}

// TODO(owner): Fill in real delivered count (e.g. 120) once verified. Remains hidden while null.
const DELIVERED_INVITATIONS_COUNT: number | null = null;

// TODO(owner): Add up to 3 real, permissioned client testimonials (Khmer name, district, wedding month, package).
// Remains strictly hidden until populated so fake testimonials are never displayed.
const CLIENT_TESTIMONIALS: ClientTestimonial[] = [];

// TODO(owner): Add a real anonymized screenshot URL of your RSVP dashboard (e.g. "/images/demo/rsvp-dashboard.png").
// Remains strictly hidden while null.
const RSVP_DASHBOARD_PREVIEW_IMAGE: string | null = null;

// TODO(owner): Confirm typical Telegram response time window before launching ads.
const TELEGRAM_RESPONSE_KH = "ជាធម្មតាឆ្លើយតបក្នុង ១៥–៣០ នាទី (ម៉ោងធ្វើការ)";
const TELEGRAM_RESPONSE_EN = "Typically replies in 15–30 min (business hours)";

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
          {/* Compact Always-Visible KHQR Payment & Response-Time Trust Strip (no implied bank partnerships) */}
          <div className="rounded-3xl border border-gold/25 bg-ivory/95 px-5 py-5 sm:px-7 sm:py-6 shadow-[0_8px_24px_rgba(21,63,53,0.04)] flex flex-col lg:flex-row items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald text-gold-light">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p
                  className={`text-sm sm:text-[15px] font-semibold text-charcoal ${
                    isKh ? "font-khmer leading-relaxed" : ""
                  }`}
                >
                  {isKh
                    ? "ទទួលទូទាត់តាម KHQR • គ្មានកម្រៃជើងសារពីស្ទូឌីយោ"
                    : "Direct KHQR Payments • No Studio Commission"}
                </p>
                <p
                  className={`text-xs text-muted mt-0.5 ${
                    isKh ? "font-khmer leading-relaxed" : ""
                  }`}
                >
                  {isKh
                    ? "ប្រាក់ចំណងដៃផ្ញើចូលគណនីផ្ទាល់របស់គូស្វាមីភរិយា (អាចមានកម្រៃធនាគារ ឬបណ្តាញទូទាត់)"
                    : "Gifts go directly to the couple's bank account (bank or network fees may apply)"}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cream border border-gold/25 px-3 py-1 font-medium text-emerald">
                    <Clock className="h-3.5 w-3.5 text-bronze shrink-0" />
                    <span className={isKh ? "font-khmer" : ""}>
                      {isKh ? TELEGRAM_RESPONSE_KH : TELEGRAM_RESPONSE_EN}
                    </span>
                  </span>
                  {DELIVERED_INVITATIONS_COUNT !== null && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-3 py-1 font-semibold text-emerald tabular-nums">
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

            {/* Single Bakong KHQR Badge (avoids implying individual bank partnerships) */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
              <div className="inline-flex flex-col items-center sm:items-end">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream px-4 py-2 text-xs font-semibold text-emerald">
                  <QrCode className="h-4 w-4 text-bronze shrink-0" />
                  <span>Bakong KHQR</span>
                </span>
                <span className={`mt-1 text-[11px] text-muted ${isKh ? "font-khmer" : ""}`}>
                  {isKh ? "ទទួលទូទាត់តាម KHQR" : "Accepts KHQR payments"}
                </span>
              </div>
              <a
                href={`https://t.me/${handle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-emerald px-4 py-2 text-xs font-semibold text-ivory hover:bg-emerald-soft transition-colors"
              >
                <Send className="h-3.5 w-3.5 text-gold-light" />
                <span>{`@${handle}`}</span>
              </a>
            </div>
          </div>
        </Reveal>

        {/* Owner-supplied Testimonials Grid (3 cards — strictly hidden until real content is added) */}
        {CLIENT_TESTIMONIALS.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CLIENT_TESTIMONIALS.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="rounded-3xl border border-gold/30 bg-ivory p-6 shadow-[0_8px_24px_rgba(21,63,53,0.04)] flex flex-col justify-between gap-4"
              >
                <p
                  className={`text-[15px] text-charcoal/90 leading-[1.86] ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {`“${isKh ? item.quoteKh : item.quoteEn}”`}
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
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold text-charcoal truncate ${
                        isKh ? "font-khmer" : "font-serif"
                      }`}
                    >
                      {isKh ? item.coupleKh : item.coupleEn}
                    </p>
                    <p className="text-xs text-muted flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-bronze" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? item.districtKh : item.districtEn}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-bronze" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? item.weddingMonthKh : item.weddingMonthEn}
                        </span>
                      </span>
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-cream border border-gold/30 px-2 py-0.5 text-[11px] font-semibold text-emerald">
                      {item.packageName}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Owner-supplied Sample RSVP Dashboard Screenshot (strictly hidden until supplied) */}
        {RSVP_DASHBOARD_PREVIEW_IMAGE && (
          <Reveal>
            <div className="rounded-3xl border border-gold/30 bg-ivory p-5 sm:p-6 shadow-[0_8px_24px_rgba(21,63,53,0.04)]">
              <p className={`text-xs font-semibold text-bronze mb-3 ${isKh ? "font-khmer" : "uppercase tracking-wider"}`}>
                {isKh ? "គំរូផ្ទាំងគ្រប់គ្រង RSVP" : "Sample RSVP Dashboard"}
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={RSVP_DASHBOARD_PREVIEW_IMAGE}
                alt="Sample Anhcheunh RSVP dashboard preview"
                className="w-full h-auto rounded-2xl border border-gold/25"
              />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
