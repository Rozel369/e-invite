/**
 * Single source of truth for Anhcheunh (អញ្ជើញ) brand identity.
 * Import from "@/lib/brand" instead of hardcoding brand strings, colors, or URLs.
 */

export const BRAND_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://e-invite-orcin.vercel.app"
).replace(/\/+$/, "");

// TODO(owner): Confirm and update Telegram handle once @anhcheunh (or new official handle) is secured.
export const BRAND_TELEGRAM_HANDLE = "roselpo";

/**
 * Owner-supplied business contact values.
 * Leave null until the owner supplies verified real details — UI hides null slots automatically.
 */
export interface BrandContactConfig {
  telegramHandle: string;
  phone: string | null;
  email: string | null;
  facebookUrl: string | null;
  facebookLabel: string | null;
  hoursKh: string | null;
  hoursEn: string | null;
}

export const BRAND_CONTACT: BrandContactConfig = {
  // TODO(owner): Confirm and update once branded @anhcheunh (or new official handle) is secured.
  telegramHandle: BRAND_TELEGRAM_HANDLE,
  // TODO(owner): Supply official phone number (or configure in Admin -> Site Settings).
  phone: null,
  // TODO(owner): Supply official contact email (e.g. "hello@anhcheunh.com").
  email: null,
  // TODO(owner): Supply official Facebook Page URL and display label.
  facebookUrl: null,
  facebookLabel: null,
  // TODO(owner): Confirm business working hours (e.g. "Daily 8:00 AM – 8:00 PM ICT").
  hoursKh: null,
  hoursEn: null,
};

/**
 * Owner-supplied order & post-purchase terms.
 * Leave null until the owner confirms exact values — UI displays the honest fallback wording.
 */
export interface BrandOrderTermsConfig {
  revisionsIncludedKh: string | null;
  revisionsIncludedEn: string | null;
  renewalAfterHostingKh: string | null;
  renewalAfterHostingEn: string | null;
  postApprovalEditsKh: string | null;
  postApprovalEditsEn: string | null;
  vipDomainKh: string | null;
  vipDomainEn: string | null;
}

export const TERMS_UNCONFIRMED_KH = "បញ្ជាក់តាម Telegram មុនបង់ប្រាក់កក់";
export const TERMS_UNCONFIRMED_EN =
  "Confirmed on Telegram before you pay the deposit";

export const BRAND_ORDER_TERMS: BrandOrderTermsConfig = {
  // TODO(owner): Confirm exact included revision rounds per package (Basic / Premium / VIP).
  revisionsIncludedKh: null,
  revisionsIncludedEn: null,
  // TODO(owner): Confirm renewal price after the included 6/12-month hosting window.
  renewalAfterHostingKh: null,
  renewalAfterHostingEn: null,
  // TODO(owner): Confirm fee/policy for edits requested after final approval.
  postApprovalEditsKh: null,
  postApprovalEditsEn: null,
  // TODO(owner): Confirm VIP custom domain (.com) ownership transfer & annual renewal cost.
  vipDomainKh: null,
  vipDomainEn: null,
};

/**
 * Guards against blank or unreplaced sample placeholder phone numbers (ending in 888999).
 */
export function getSafeContactPhone(raw?: string | null): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.replace(/\D/g, "").endsWith("888999")) return null;
  return trimmed;
}

export const BRAND = {
  name: "Anhcheunh",
  khmerName: "អញ្ជើញ",
  displayName: "Anhcheunh — អញ្ជើញ",
  taglineEn: "Digital Wedding Invitation",
  taglineKh: "ធៀបការឌីជីថលប្រណីត",
  seoTitle: "Anhcheunh — ធៀបការឌីជីថល | Digital Wedding Invitations",
  seoDescriptionKh:
    "ធៀបការឌីជីថលពីរភាសា (ខ្មែរ & អង់គ្លេស) ពី Anhcheunh (អញ្ជើញ) — ភ្ជាប់មកជាមួយ RSVP, Google Maps, កម្រងរូបភាព, នាឡិការាប់ថយក្រោយ, តន្ត្រី និង KHQR ចំណងដៃ។",
  seoDescriptionEn:
    "Anhcheunh (អញ្ជើញ) crafts luxury bilingual Khmer & English digital wedding invitations in Cambodia with RSVP, Google Maps, music, and KHQR gifts.",
  keywords: [
    "Anhcheunh",
    "អញ្ជើញ",
    "ធៀបការឌីជីថល",
    "Khmer wedding invitation",
    "Cambodia digital wedding invitation",
    "KHQR",
    "Digital RSVP Cambodia",
  ],
  copyright: "© 2026 Anhcheunh",
  footerCreditKh: "បង្កើតដោយ Anhcheunh",
  merchantLabel: "Anhcheunh • ABA / Bakong",
  siteUrl: BRAND_SITE_URL,
  colors: {
    emerald: "#153F35",
    emeraldSoft: "#1F5246",
    emeraldDark: "#0F2E27",
    gold: "#C8A35C",
    goldLight: "#E2C686",
    goldDark: "#7A5B1F",
    ivory: "#F5EFDD",
    ivorySoft: "#FAF6EB",
    ivoryCard: "#FFFDF7",
    charcoal: "#1C1B1A",
    muted: "#535048",
  },
  assets: {
    logo: "/brand/logo.svg",
    logoOnDark: "/brand/logo-on-dark.svg",
    logoMonoBlack: "/brand/logo-mono-black.svg",
    logoMonoWhite: "/brand/logo-mono-white.svg",
    icon: "/brand/icon.svg",
    iconOnDark: "/brand/icon-on-dark.svg",
    iconTransparent: "/brand/icon-transparent.svg",
    icon512: "/brand/icon-512.png",
    appleTouchIcon: "/brand/apple-touch-icon.png",
    ogImage: "/brand/og-image.png",
  },
  socials: {
    // TODO(owner): Update telegramHandle once @anhcheunh is secured.
    telegramHandle: BRAND_TELEGRAM_HANDLE,
    telegramUrl: `https://t.me/${BRAND_TELEGRAM_HANDLE}`,
    // TODO(owner): Add Facebook Page / Instagram / TikTok URLs once live.
  },
} as const;
