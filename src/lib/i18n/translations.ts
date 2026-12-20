export type SiteLang = "kh" | "en";

/**
 * Helper maps so Khmer translations exist for DB-driven pricing feature strings
 * and template descriptions even when loaded from existing Supabase rows.
 */
export const PRICING_FEATURE_KH_MAP: Record<string, string> = {
  "Basic Templates Only (Romduol Silk, Atelier Ivory)":
    "គំរូកញ្ចប់ Basic ប៉ុណ្ណោះ (Romduol Silk, Atelier Ivory)",
  "Choice of Basic & Minimalist Templates":
    "គំរូកញ្ចប់ Basic និង Minimalist",
  "Access to Basic & Premium Templates (excludes VIP)":
    "គំរូកញ្ចប់ Basic និង Premium (មិនរួម VIP)",
  "Access to Basic & Premium Templates":
    "គំរូកញ្ចប់ Basic និង Premium",
  "All Templates (Basic, Premium & VIP Custom)":
    "គំរូទាំងអស់ (Basic, Premium និង VIP Custom)",
  "Bilingual Khmer & English Text":
    "អត្ថបទពីរភាសា ខ្មែរ និងអង់គ្លេស",
  "Bilingual Khmer & English + Guest Name URL (?to=)":
    "ពីរភាសា ខ្មែរ/អង់គ្លេស + តំណភ្ជាប់ឈ្មោះភ្ញៀវ (?to=)",
  "Bilingual Khmer & English + Guest Name URL":
    "ពីរភាសា ខ្មែរ/អង់គ្លេស + តំណភ្ជាប់ឈ្មោះភ្ញៀវ",
  "Google Maps Venue Navigation":
    "ផែនទី Google Maps នាំផ្លូវទៅទីតាំង",
  "Google Maps for Ceremony & Reception":
    "ផែនទី Google Maps សម្រាប់ពិធីព្រឹក និងល្ងាច",
  "Multi-Event Schedule & Google Maps":
    "កាលវិភាគច្រើនពិធី និងផែនទី Google Maps",
  "Live Countdown Timer":
    "នាឡិការាប់ថយក្រោយផ្ទាល់",
  "Live Countdown + Add to Calendar":
    "នាឡិការាប់ថយក្រោយ + រក្សាទុកក្នុងប្រតិទិន",
  "Live Countdown + Calendar & Reminders":
    "នាឡិការាប់ថយក្រោយ + ប្រតិទិន និងការរំលឹក",
  "Up to 8 Pre-Wedding Photos (Masonry + Lightbox)":
    "រូបថត Pre-Wedding រហូតដល់ ៨ សន្លឹក (Masonry + Lightbox)",
  "Up to 8 Pre-Wedding Photos":
    "រូបថត Pre-Wedding រហូតដល់ ៨ សន្លឹក",
  "Up to 25 HD Pre-Wedding Photos":
    "រូបថត Pre-Wedding កម្រិត HD រហូតដល់ ២៥ សន្លឹក",
  "Unlimited HD Photo & Video Gallery":
    "កម្រងរូបភាព HD និងវីដេអូមិនកំណត់",
  "Digital RSVP & Studio CSV Guest List Export":
    "ការបញ្ជាក់ RSVP និងនាំចេញបញ្ជីភ្ញៀវ CSV",
  "Digital RSVP & Guest Wishes":
    "ការបញ្ជាក់ RSVP និងពាក្យជូនពរភ្ញៀវ",
  "Digital RSVP + Studio CSV Guest List Export":
    "ការបញ្ជាក់ RSVP និងនាំចេញបញ្ជីភ្ញៀវ CSV",
  "Digital RSVP Dashboard & Export":
    "ការបញ្ជាក់ RSVP និងនាំចេញបញ្ជីភ្ញៀវ",
  "Priority RSVP Management & CSV Export":
    "គ្រប់គ្រង RSVP អាទិភាព និងនាំចេញ CSV",
  "Priority RSVP Dashboard + Seating Notes":
    "ផ្ទាំងគ្រប់គ្រង RSVP អាទិភាព និងកំណត់ចំណាំតុអង្គុយ",
  "Priority RSVP Dashboard & Seating Notes":
    "ផ្ទាំងគ្រប់គ្រង RSVP អាទិភាព និងកំណត់ចំណាំតុអង្គុយ",
  "6 Months Live Hosting After Wedding":
    "រក្សាទុកដំណើរការ ៦ ខែក្រោយថ្ងៃរៀបការ",
  "12 Months Live Hosting After Wedding":
    "រក្សាទុកដំណើរការ ១២ ខែក្រោយថ្ងៃរៀបការ",
  "KHQR Gift / Angpao Integration":
    "មុខងារចំណងដៃតាម KHQR",
  "KHQR Gift / Angpao (USD & KHR)":
    "ចំណងដៃតាម KHQR (USD & KHR)",
  "Multi-Bank KHQR Gift / Angpao Suite":
    "ចំណងដៃតាម KHQR ច្រើនធនាគារ",
  "Custom Background Music":
    "តន្ត្រីកំដរពិធីផ្ទាល់ខ្លួន",
  "Custom Background Music Track":
    "តន្ត្រីកំដរពិធីផ្ទាល់ខ្លួន",
  "Custom Background Music & Intro Animation":
    "តន្ត្រីកំដរពិធី និងចលនាបើកធៀបការ",
  "Personalized Guest Name URL (?to=)":
    "តំណភ្ជាប់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន (?to=)",
  "Personalized Guest Links (?to= Unlimited)":
    "តំណភ្ជាប់ឈ្មោះភ្ញៀវ (?to= មិនកំណត់)",
  "Personalized Guest Links (Unlimited)":
    "តំណភ្ជាប់ឈ្មោះភ្ញៀវ (មិនកំណត់)",
  "Custom Domain & Bespoke Design":
    "ដែនផ្ទាល់ខ្លួន (.com) និងការរចនាពិសេស",
  "Bespoke Art Direction & Custom Crest":
    "រចនាបថផ្ទាល់ខ្លួន និងនិមិត្តសញ្ញាគូស្វាមីភរិយា",
  "Custom Domain (.com) — Year 1 Included":
    "ដែនផ្ទាល់ខ្លួន (.com) — រួមបញ្ចូលឆ្នាំទី ១",
  "Dedicated Custom Domain (.com) Included":
    "រួមបញ្ចូលដែនផ្ទាល់ខ្លួន (.com) — ឆ្នាំទី ១",
  "Dedicated Custom Domain (.com)":
    "ដែនផ្ទាល់ខ្លួន (.com) ផ្ទាល់ខ្លួន",
  "Dedicated Custom Domain & Concierge":
    "ដែនផ្ទាល់ខ្លួន (.com) និងជំនួយការ VIP",
};

/**
 * Single canonical Khmer name per template slug — strictly distinct from
 * filter category names so stale DB rows can never reintroduce duplicates:
 *   Categories: ប្រពៃណីខ្មែរ | សាមញ្ញទំនើប | ផ្កាប្រណីត | មាសរាជវង្ស
 */
export const CANONICAL_TEMPLATE_KH_NAME: Record<string, string> = {
  "angkor-heritage": "មរតកអង្គរ",
  "romduol-silk": "សូត្ររំដួល",
  "atelier-ivory": "វិចិត្រភ្លុកដំរី",
  "monochrome-vows": "ពាក្យសន្យាខ្មៅស",
  "jardin-de-rose": "សួនផ្កាកុលាប",
  "blossom-peony": "បុប្ផារីកស្រស់",
  "imperial-champagne": "សាំប៉ាញរាជវង្ស",
  "golden-palace": "វិមានមាស",
};

export function getCanonicalTemplateKhName(
  slug?: string | null,
  fallback?: string | null
): string {
  const key = (slug ?? "").trim().toLowerCase();
  if (key && CANONICAL_TEMPLATE_KH_NAME[key]) {
    return CANONICAL_TEMPLATE_KH_NAME[key];
  }
  return (fallback ?? "").trim() || "គំរូធៀបការ";
}

export const CATEGORY_KH_MAP: Record<string, string> = {
  All: "ទាំងអស់",
  "Traditional Khmer": "ប្រពៃណីខ្មែរ",
  "Modern Minimalist": "សាមញ្ញទំនើប",
  "Floral Luxury": "ផ្កាប្រណីត",
  "Royal Gold": "មាសរាជវង្ស",
};

export function translatePackageKh(nameEn: string, fallbackKh?: string): string {
  const lower = nameEn.toLowerCase();
  if (lower.includes("vip")) return "កញ្ចប់ VIP Custom";
  if (lower.includes("basic") || lower.includes("standard")) return "កញ្ចប់ Basic";
  if (lower.includes("premium")) return "កញ្ចប់ Premium";
  return fallbackKh || nameEn;
}

export function translateFeatureLabel(label: string, lang: SiteLang): string {
  if (lang === "en") return label;
  return PRICING_FEATURE_KH_MAP[label] ?? label;
}

export function translateCategory(category: string, lang: SiteLang): string {
  if (lang === "en") return category;
  return CATEGORY_KH_MAP[category] ?? category;
}

export function translateTierLabel(tier: string, lang: SiteLang): string {
  if (lang === "en") return tier;
  return translatePackageKh(tier, tier);
}
