"use client";

import Link from "next/link";
import { Send, Heart, Phone, Mail, Clock, MapPin, ArrowUp } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { getCanonicalTemplateKhName } from "@/lib/i18n/translations";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";

interface FooterProps {
  siteSettings?: SiteSettingsRow;
  lang?: "kh" | "en";
}

// Placeholder phone guard so unreplaced sample numbers are never rendered as live tel: links.
function getSafeContactPhone(raw?: string | null): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.replace(/\D/g, "").endsWith("888999")) return null;
  return trimmed;
}

// TODO(owner): Supply official contact email (e.g. "hello@anhcheunh.com"). Hidden while null.
const CONTACT_EMAIL: string | null = null;
// TODO(owner): Confirm business working hours (e.g. "Daily 8:00 AM – 8:00 PM ICT"). Hidden while null.
const WORKING_HOURS_KH: string | null = null;
const WORKING_HOURS_EN: string | null = null;

// TODO(owner): Add official Facebook / Instagram / TikTok URLs and branded @anhcheunh Telegram handle once live.
const SOCIAL_LINKS: {
  id: "facebook" | "instagram" | "tiktok";
  label: string;
  href: string | null;
}[] = [
  { id: "facebook", label: "Facebook", href: null },
  { id: "instagram", label: "Instagram", href: null },
  { id: "tiktok", label: "TikTok", href: null },
];

const POPULAR_TEMPLATE_LINKS = [
  { slug: "angkor-heritage", en: "Angkor Heritage", tier: "Premium" },
  { slug: "jardin-de-rose", en: "Jardin de Rose", tier: "Premium" },
  { slug: "imperial-champagne", en: "Imperial Champagne", tier: "VIP" },
  { slug: "blossom-peony", en: "Blossom Peony", tier: "VIP" },
];

export function Footer({ siteSettings, lang = "kh" }: FooterProps) {
  const isKh = lang === "kh";
  const telegramHandle =
    (siteSettings?.telegram_username || DEFAULT_TELEGRAM_HANDLE)
      .trim()
      .replace(/^@/, "") || DEFAULT_TELEGRAM_HANDLE;
  const contactPhone = getSafeContactPhone(siteSettings?.contact_phone);
  const telHref = contactPhone
    ? `tel:${contactPhone.replace(/[^\d+]/g, "")}`
    : null;
  const activeSocials = SOCIAL_LINKS.filter((s) => Boolean(s.href));
  const workingHours = isKh ? WORKING_HOURS_KH : WORKING_HOURS_EN;

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-emerald text-ivory border-t border-gold/30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-9 pb-10 border-b border-gold/20">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.assets.logoOnDark}
                alt={`${BRAND.name} (${BRAND.khmerName}) — ${BRAND.taglineEn}`}
                width={150}
                height={168}
                className="h-24 sm:h-28 w-auto object-contain"
              />
            </Link>
            <p
              className={`mt-3 max-w-sm text-[15px] text-ivory/85 ${
                isKh ? "font-khmer leading-[1.86]" : "leading-relaxed text-sm"
              }`}
            >
              {isKh
                ? "រៀបចំធៀបការឌីជីថលពីរភាសា (ខ្មែរ & អង់គ្លេស) សម្រាប់គូស្វាមីភរិយាទំនើបនៅកម្ពុជា និងទូទាំងពិភពលោក។"
                : "Crafting romantic, bilingual Khmer & English digital wedding invitations for modern couples in Cambodia and around the world."}
            </p>
          </div>

          {/* Explore & Policies Column */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "ស្វែងយល់" : "Explore"}
            </h3>
            <ul
              className={`mt-3.5 space-y-2.5 text-sm text-ivory/85 ${
                isKh ? "font-khmer" : ""
              }`}
            >
              <li>
                <a href="#features" className="hover:text-gold-light transition-colors">
                  {isKh ? "មុខងារពិសេស" : "Features"}
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-gold-light transition-colors">
                  {isKh ? "របៀបបញ្ជាទិញ" : "How It Works"}
                </a>
              </li>
              <li>
                <a href="#templates" className="hover:text-gold-light transition-colors">
                  {isKh ? "គំរូធៀបការ" : "Templates"}
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-gold-light transition-colors">
                  {isKh ? "កញ្ចប់តម្លៃ" : "Pricing"}
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-gold-light transition-colors">
                  {isKh ? "សំណួរញឹកញាប់" : "FAQ"}
                </a>
              </li>
            </ul>
          </div>

          {/* Middle Column: Popular Templates & Packages */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "គំរូពេញនិយម" : "Popular Templates"}
            </h3>
            <ul className="mt-3.5 space-y-2 text-sm text-ivory/85">
              {POPULAR_TEMPLATE_LINKS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/preview/${item.slug}`}
                    className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
                  >
                    <span className={isKh ? "font-khmer" : ""}>
                      {isKh ? getCanonicalTemplateKhName(item.slug, item.en) : item.en}
                    </span>
                    <span className="text-[11px] rounded-full border border-gold/30 px-2 py-0.5 text-gold-light/90">
                      {item.tier}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "កញ្ចប់តម្លៃ" : "Packages"}
            </h3>
            <ul className="mt-2.5 flex flex-wrap gap-2 text-xs text-ivory/90 tabular-nums">
              <li>
                <a
                  href="#pricing"
                  className="inline-block rounded-full border border-gold/30 bg-white/6 px-3 py-1 hover:border-gold hover:text-gold-light transition-colors"
                >
                  Basic • $29
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  className="inline-block rounded-full border border-gold/45 bg-gold/15 px-3 py-1 text-gold-light hover:bg-gold/25 transition-colors"
                >
                  Premium • $59
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  className="inline-block rounded-full border border-gold/30 bg-white/6 px-3 py-1 hover:border-gold hover:text-gold-light transition-colors"
                >
                  VIP • $119
                </a>
              </li>
            </ul>
          </div>

          {/* Concierge Contact Column */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "ទំនាក់ទំនងយើងខ្ញុំ" : "Contact Concierge"}
            </h3>
            <p
              className={`mt-3.5 text-sm text-ivory/85 ${
                isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
              }`}
            >
              {isKh
                ? "មានសំណួរអំពីគំរូ ការរចនាផ្ទាល់ខ្លួន ឬការបញ្ជាទិញ? ផ្ញើសារមកកាន់ក្រុមការងារយើងខ្ញុំផ្ទាល់។"
                : "Questions about templates, bespoke designs, or orders? Chat directly with our studio team."}
            </p>
            <a
              href={`https://t.me/${telegramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-5 py-2.5 text-xs font-semibold text-charcoal transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              <span>
                {isKh
                  ? `ជជែកតាម Telegram (@${telegramHandle})`
                  : `Chat on Telegram (@${telegramHandle})`}
              </span>
            </a>

            <div className="mt-4 space-y-2 text-xs text-ivory/85">
              <p className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-gold-light shrink-0" />
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "ភ្នំពេញ ប្រទេសកម្ពុជា" : "Phnom Penh, Cambodia"}
                </span>
              </p>

              {telHref && contactPhone && (
                <p>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-gold-light shrink-0" />
                    <span className="tabular-nums">{contactPhone}</span>
                  </a>
                </p>
              )}

              {CONTACT_EMAIL && (
                <p>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-gold-light shrink-0" />
                    <span>{CONTACT_EMAIL}</span>
                  </a>
                </p>
              )}

              {workingHours && (
                <p className="inline-flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-gold-light shrink-0" />
                  <span className={isKh ? "font-khmer" : ""}>{workingHours}</span>
                </p>
              )}
            </div>

            {/* Social icon slots — automatically shown once owner fills official URLs */}
            {activeSocials.length > 0 && (
              <div className="mt-4 flex items-center gap-2.5">
                {activeSocials.map((social) => (
                  <a
                    key={social.id}
                    href={social.href ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-white/8 text-xs font-semibold text-gold-light hover:bg-gold hover:text-charcoal transition-colors"
                  >
                    {social.id === "facebook" && "f"}
                    {social.id === "instagram" && "IG"}
                    {social.id === "tiktok" && "TT"}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Policies Row — larger accessible links */}
        <div className="py-5 border-b border-gold/15 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label={isKh ? "គោលការណ៍" : "Policies"}
            className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ivory/85 ${
              isKh ? "font-khmer" : ""
            }`}
          >
            <Link href="/terms" className="py-1 hover:text-gold-light transition-colors">
              {isKh ? "លក្ខខណ្ឌសេវាកម្ម" : "Terms of Service"}
            </Link>
            <Link href="/privacy" className="py-1 hover:text-gold-light transition-colors">
              {isKh ? "គោលការណ៍ឯកជនភាព" : "Privacy Policy"}
            </Link>
            <Link href="/refund" className="py-1 hover:text-gold-light transition-colors">
              {isKh ? "គោលការណ៍បង្វិលប្រាក់" : "Refund Policy"}
            </Link>
          </nav>

          <button
            type="button"
            onClick={handleBackToTop}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/40 bg-white/8 px-4 py-1.5 text-xs font-semibold text-gold-light hover:bg-gold hover:text-charcoal transition-colors ${
              isKh ? "font-khmer" : ""
            }`}
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>{isKh ? "ឡើងលើ" : "Back to top"}</span>
          </button>
        </div>

        {/* Bottom Copyright — explicit string spacing */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/80">
          <p className="text-center sm:text-left">
            {`© 2026 ${BRAND.name} (${BRAND.khmerName}) — ${BRAND.taglineEn}. All rights reserved.`}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <span>Crafted with</span>
            <Heart className="h-3.5 w-3.5 text-gold-light fill-gold/60" />
            <span>in Phnom Penh</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
