/**
 * Single source of truth for Anhcheunh (អញ្ជើញ) brand identity.
 * Import from "@/lib/brand" instead of hardcoding brand strings, colors, or URLs.
 */

export const BRAND_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://e-invite-orcin.vercel.app"
).replace(/\/+$/, "");

// TODO(owner): Confirm and update Telegram handle once @anhcheunh (or new official handle) is secured.
export const BRAND_TELEGRAM_HANDLE = "roselpo";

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
