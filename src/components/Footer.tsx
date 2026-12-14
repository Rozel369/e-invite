import Link from "next/link";
import { Sparkles, Send, Heart, Phone } from "lucide-react";
import type { SiteSettingsRow } from "@/lib/supabase/types";

interface FooterProps {
  siteSettings?: SiteSettingsRow;
}

export function Footer({ siteSettings }: FooterProps) {
  const telegramHandle = (siteSettings?.telegram_username || "einvite_kh").replace(
    /^@/,
    ""
  );
  const contactPhone = siteSettings?.contact_phone || "+855 12 888 999";
  return (
    <footer className="bg-charcoal text-ivory border-t border-gold/25">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-gold/15">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 border border-gold/40">
                <Sparkles className="h-4 w-4 text-gold-light" />
              </div>
              <div>
                <span className="font-serif text-xl font-semibold tracking-wide text-ivory block leading-none">
                  E-Invite
                </span>
                <span className="font-khmer text-[11px] text-gold-light mt-1 block">
                  ធៀបការឌីជីថលប្រណីត
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-ivory/70 leading-relaxed">
              Crafting romantic, bilingual Khmer &amp; English digital wedding
              invitations for modern couples in Cambodia and around the world.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <a href="#templates" className="hover:text-gold-light transition-colors">
                  Templates
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-gold-light transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-gold-light transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-gold-light transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-gold-light transition-colors">
                  Login / Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge CTA */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-light">
              Wedding Concierge
            </h3>
            <p className="mt-4 text-sm text-ivory/75 leading-relaxed">
              Need a bespoke wedding suite or have questions about custom
              Khmer calligraphy? Chat with our designers directly.
            </p>
            <a
              href={`https://t.me/${telegramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light px-6 py-3 text-xs font-semibold text-charcoal transition-transform hover:-translate-y-0.5"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Chat on Telegram (@{telegramHandle})</span>
            </a>
            <p className="mt-3 flex items-center gap-2 text-xs text-ivory/65">
              <Phone className="h-3.5 w-3.5 text-gold-light" />
              <span>{contactPhone}</span>
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>© 2026 E-Invite Cambodia. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <span>Crafted with</span>
            <Heart className="h-3.5 w-3.5 text-gold fill-gold/50" />
            <span>in Phnom Penh</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
