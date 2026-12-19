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

  return (
    <footer className="bg-emerald text-ivory border-t border-gold/30">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-9 pb-10 border-b border-gold/20">
          {/* Brand Column — duplicate tagline removed (already inside logo image) */}
          <div className="md:col-span-5">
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
                isKh ? "font-khmer leading-[1.8]" : "leading-relaxed text-sm"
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
              className={`mt-3.5 space-y-2.5 text-sm text-ivory/80 ${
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
              className={`mt-3 space-y-2 text-xs text-ivory/75 ${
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

          {/* Concierge Contact Column */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              {isKh ? "ទំនាក់ទំនងយើងខ្ញុំ" : "Contact Concierge"}
            </h3>
            <p
              className={`mt-3.5 text-sm text-ivory/80 ${
                isKh ? "font-khmer leading-[1.8]" : "leading-relaxed"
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
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-6 py-2.5 text-xs font-semibold text-charcoal transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {isKh
                  ? `ជជែកតាម Telegram (@${telegramHandle})`
                  : `Chat on Telegram (@${telegramHandle})`}
              </span>
            </a>

            {telHref && contactPhone && (
              <p className="mt-3.5">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 text-xs text-ivory/85 hover:text-gold-light transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-light" />
                  <span className="tabular-nums">{contactPhone}</span>
                </a>
              </p>
            )}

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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/35 bg-white/8 text-xs font-semibold text-gold-light hover:bg-gold hover:text-charcoal transition-colors"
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

        {/* Bottom Copyright — exact spacing fix */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/75">
          <p>
            © 2026 {BRAND.name} ({BRAND.khmerName}) — {BRAND.taglineEn}. All rights reserved.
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
