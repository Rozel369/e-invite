"use client";

import { Send, Phone, Mail, Clock, ExternalLink, MapPin } from "lucide-react";
import { BRAND_CONTACT, getSafeContactPhone } from "@/lib/brand";
import type { SiteLang } from "@/lib/i18n/translations";
import type { SiteSettingsRow } from "@/lib/supabase/types";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";

interface ContactTrustRowProps {
  siteSettings?: Pick<SiteSettingsRow, "telegram_username" | "contact_phone">;
  lang?: SiteLang;
  tone?: "dark" | "light";
  showLocation?: boolean;
}

/**
 * Renders structured contact slots (Telegram, Phone, Email, Facebook, Hours)
 * ONLY when real config values exist — never shows empty placeholders to customers.
 */
export function ContactTrustRow({
  siteSettings,
  lang = "kh",
  tone = "light",
  showLocation = false,
}: ContactTrustRowProps) {
  const isKh = lang === "kh";
  const telegramHandle =
    (siteSettings?.telegram_username || BRAND_CONTACT.telegramHandle || DEFAULT_TELEGRAM_HANDLE)
      .trim()
      .replace(/^@/, "") || DEFAULT_TELEGRAM_HANDLE;
  const contactPhone = getSafeContactPhone(
    siteSettings?.contact_phone || BRAND_CONTACT.phone
  );
  const telHref = contactPhone
    ? `tel:${contactPhone.replace(/[^\d+]/g, "")}`
    : null;
  const email = BRAND_CONTACT.email?.trim() || null;
  const facebookUrl = BRAND_CONTACT.facebookUrl?.trim() || null;
  const facebookLabel = BRAND_CONTACT.facebookLabel?.trim() || "Facebook";
  const hours = isKh ? BRAND_CONTACT.hoursKh?.trim() : BRAND_CONTACT.hoursEn?.trim();

  const isDark = tone === "dark";
  const itemClass = isDark
    ? "inline-flex items-center gap-2 text-xs text-ivory/90 hover:text-gold-light transition-colors"
    : "inline-flex items-center gap-2 rounded-full border border-gold/30 bg-ivory px-3 py-1.5 text-xs font-medium text-emerald hover:border-emerald/45 transition-colors";
  const iconClass = isDark ? "h-3.5 w-3.5 text-gold-light shrink-0" : "h-3.5 w-3.5 text-bronze shrink-0";

  return (
    <div
      className={
        isDark
          ? "space-y-2 text-xs text-ivory/85"
          : "flex flex-wrap items-center gap-2"
      }
      aria-label={isKh ? "បណ្តាញទំនាក់ទំនង" : "Contact channels"}
    >
      <div className={isDark ? "" : "inline-flex"}>
        <a
          href={`https://t.me/${telegramHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className={itemClass}
        >
          <Send className={iconClass} />
          <span>{`Telegram @${telegramHandle}`}</span>
        </a>
      </div>

      {showLocation && (
        <p className={isDark ? "inline-flex items-center gap-2" : itemClass}>
          <MapPin className={iconClass} />
          <span className={isKh ? "font-khmer" : ""}>
            {isKh ? "ភ្នំពេញ ប្រទេសកម្ពុជា" : "Phnom Penh, Cambodia"}
          </span>
        </p>
      )}

      {telHref && contactPhone && (
        <div className={isDark ? "" : "inline-flex"}>
          <a href={telHref} className={itemClass}>
            <Phone className={iconClass} />
            <span className="tabular-nums">{contactPhone}</span>
          </a>
        </div>
      )}

      {email && (
        <div className={isDark ? "" : "inline-flex"}>
          <a href={`mailto:${email}`} className={itemClass}>
            <Mail className={iconClass} />
            <span>{email}</span>
          </a>
        </div>
      )}

      {facebookUrl && (
        <div className={isDark ? "" : "inline-flex"}>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={itemClass}
          >
            <ExternalLink className={iconClass} />
            <span>{facebookLabel}</span>
          </a>
        </div>
      )}

      {hours && (
        <p className={isDark ? "inline-flex items-center gap-2" : itemClass}>
          <Clock className={iconClass} />
          <span className={isKh ? "font-khmer" : ""}>{hours}</span>
        </p>
      )}
    </div>
  );
}
