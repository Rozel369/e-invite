import Link from "next/link";
import { Send, Heart, Phone } from "lucide-react";
import { BRAND } from "@/lib/brand";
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

// TODO(owner): Add real Facebook Page URL and Messenger link here if you want social buttons shown.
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

  return (
    <footer className="bg-emerald text-ivory border-t border-gold/30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-gold/20">
          {/* Brand Column — on-dark logo variant on emerald surface */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex flex-col items-start gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.assets.logoOnDark}
                alt={`${BRAND.name} (${BRAND.khmerName}) — ${BRAND.taglineEn}`}
                width={150}
                height={168}
                className="h-28 w-auto object-contain"
              />
              <span className="font-khmer text-xs text-gold-light">
                {BRAND.khmerName} • {BRAND.taglineKh}
              </span>
            </Link>
            <p
              className={`mt-4 max-w-sm text-sm text-ivory/80 leading-relaxed ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {isKh
                ? "រៀបចំធៀបការឌីជីថលពីរភាសា (ខ្មែរ & អង់គ្លេស) សម្រាប់គូស្វាមីភរិយាទំនើបនៅកម្ពុជា និងទូទាំងពិភពលោក។"
                : "Crafting romantic, bilingual Khmer & English digital wedding invitations for modern couples in Cambodia and around the world."}
            </p>
          </div>

          {/* Navigation — matches exact page order */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "ស្វែងយល់" : "Explore"}
            </h3>
            <ul
              className={`mt-4 space-y-2.5 text-sm text-ivory/75 ${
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

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "គោលការណ៍" : "Policies"}
            </h3>
            <ul
              className={`mt-3 space-y-2 text-xs text-ivory/70 ${
                isKh ? "font-khmer" : ""
              }`}
            >
              <li>
                <Link href="/terms" className="hover:text-gold-light transition-colors">
                  {isKh ? "លក្ខខណ្ឌសេវាកម្ម" : "Terms of Service"}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-gold-light transition-colors">
                  {isKh ? "គោលការណ៍ឯកជនភាព" : "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-gold-light transition-colors">
                  {isKh ? "គោលការណ៍បង្វិលប្រាក់" : "Refund Policy"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge CTA */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "ទំនាក់ទំនងយើងខ្ញុំ" : "Contact Concierge"}
            </h3>
            <p
              className={`mt-4 text-sm text-ivory/75 leading-relaxed ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {isKh
                ? "មានសំណួរអំពីគំរូ ការរចនាផ្ទាល់ខ្លួន ឬការបញ្ជាទិញ? ផ្ញើសារមកកាន់ក្រុមការងារយើងខ្ញុំដោយផ្ទាល់។"
                : "Need a bespoke wedding suite or have questions about custom Khmer calligraphy? Chat with our designers directly."}
            </p>
            <a
              href={`https://t.me/${telegramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-6 py-3 text-xs font-semibold text-charcoal transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {isKh
                  ? `ជជែកតាម Telegram (@${telegramHandle})`
                  : `Chat on Telegram (@${telegramHandle})`}
              </span>
            </a>

            {telHref && contactPhone && (
              <p className="mt-4">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 text-xs text-ivory/80 hover:text-gold-light transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-light" />
                  <span className="tabular-nums">{contactPhone}</span>
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/70">
          <p>
            {BRAND.copyright} ({BRAND.khmerName}) — {BRAND.taglineEn}. All rights reserved.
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
