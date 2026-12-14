export type TemplateCategory =
  | "All"
  | "Traditional Khmer"
  | "Modern Minimalist"
  | "Floral Luxury"
  | "Royal Gold";

export interface WeddingTemplate {
  id: string;
  name: string;
  khmerName: string;
  category: Exclude<TemplateCategory, "All">;
  tier: "Basic" | "Premium" | "VIP Custom";
  coupleEn: string;
  coupleKh: string;
  date: string;
  venue: string;
  description: string;
  palette: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    border: string;
  };
  popular?: boolean;
}

export interface FeatureItem {
  id: string;
  title: string;
  khmerTitle: string;
  description: string;
  highlight: string;
  iconName: "rsvp" | "maps" | "music" | "gallery" | "countdown" | "khqr";
}

export interface PricingTier {
  id: string;
  name: "Basic" | "Premium" | "VIP Custom";
  khmerName: string;
  price: string;
  period: string;
  badge?: string;
  description: string;
  featured?: boolean;
  features: {
    label: string;
    included: boolean;
  }[];
  telegramText: string;
}

export interface FaqItem {
  question: string;
  khmerQuestion: string;
  answer: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "All",
  "Traditional Khmer",
  "Modern Minimalist",
  "Floral Luxury",
  "Royal Gold",
];

export const WEDDING_TEMPLATES: WeddingTemplate[] = [
  {
    id: "angkor-heritage",
    name: "Angkor Heritage",
    khmerName: "មរតកអង្គរ",
    category: "Traditional Khmer",
    tier: "Premium",
    coupleEn: "Sovann & Bopha",
    coupleKh: "សុវណ្ណ & បុប្ផា",
    date: "14 February 2027",
    venue: "Chroy Changvar Grand Hall, Phnom Penh",
    description:
      "Intricate Khmer Kbach corner frames paired with classical Moul calligraphy and warm temple-gold tones.",
    palette: {
      bg: "#231B15",
      surface: "#2E231B",
      accent: "#D9B36C",
      text: "#F9F3E7",
      border: "#A68243",
    },
    popular: true,
  },
  {
    id: "romduol-silk",
    name: "Romduol Silk",
    khmerName: "សូត្ររំដួល",
    category: "Traditional Khmer",
    tier: "Basic",
    coupleEn: "Vichea & Kanha",
    coupleKh: "វិជ្ជា & កញ្ញា",
    date: "22 March 2027",
    venue: "Koh Pich Convention Center, Phnom Penh",
    description:
      "Soft ivory Khmer silk backdrop adorned with delicate golden Romduol motifs and ceremonial bilingual layout.",
    palette: {
      bg: "#FBF6EC",
      surface: "#FFFFFF",
      accent: "#B88E44",
      text: "#2A2118",
      border: "#DFC48C",
    },
  },
  {
    id: "atelier-ivory",
    name: "Atelier Ivory",
    khmerName: "សាមញ្ញទំនើប",
    category: "Modern Minimalist",
    tier: "Basic",
    coupleEn: "David & Sreynich",
    coupleKh: "ដេវីដ & ស្រីនិច្ច",
    date: "08 May 2027",
    venue: "Rosewood Phnom Penh",
    description:
      "Editorial magazine typography with generous whitespace, fine architectural hairlines, and serene balance.",
    palette: {
      bg: "#FAF8F5",
      surface: "#FFFFFF",
      accent: "#8C7355",
      text: "#1C1B1A",
      border: "#E3DCD2",
    },
    popular: true,
  },
  {
    id: "monochrome-vows",
    name: "Monochrome Vows",
    khmerName: "សន្យាស្នេហ៍",
    category: "Modern Minimalist",
    tier: "Premium",
    coupleEn: "Rithy & Maly",
    coupleKh: "ឫទ្ធី & ម៉ាលី",
    date: "19 June 2027",
    venue: "Hyatt Regency Phnom Penh",
    description:
      "Ultra-chic deep charcoal canvas with crisp serif contrast and minimalist interactive timeline cards.",
    palette: {
      bg: "#181818",
      surface: "#232221",
      accent: "#D6B77B",
      text: "#F5F2EC",
      border: "#3D3934",
    },
  },
  {
    id: "jardin-de-rose",
    name: "Jardin de Rose",
    khmerName: "សួនផ្កាកុលាប",
    category: "Floral Luxury",
    tier: "Premium",
    coupleEn: "Piseth & Leakhena",
    coupleKh: "ពិសិដ្ឋ & លក្ខិណា",
    date: "11 November 2027",
    venue: "Sofitel Phnom Penh Phokeethra",
    description:
      "Romantic blush botanicals, soft watercolor petals, and flowing italic scripts designed for garden receptions.",
    palette: {
      bg: "#FDF5F2",
      surface: "#FFFFFF",
      accent: "#B9836E",
      text: "#342724",
      border: "#E8CEC3",
    },
    popular: true,
  },
  {
    id: "blossom-peony",
    name: "Blossom Peony",
    khmerName: "ផ្កាព្យូនីប្រណីត",
    category: "Floral Luxury",
    tier: "VIP Custom",
    coupleEn: "Narith & Socheata",
    coupleKh: "ណារិទ្ធ & សុជាតា",
    date: "05 December 2027",
    venue: "Raffles Hotel Le Royal",
    description:
      "Layered ivory parchment framed with champagne foliage, animated petal drift, and bespoke crest monogram.",
    palette: {
      bg: "#F8F3EC",
      surface: "#FFFDF9",
      accent: "#C09359",
      text: "#2C241E",
      border: "#E3CFB4",
    },
  },
  {
    id: "imperial-champagne",
    name: "Imperial Champagne",
    khmerName: "មាសរាជវង្ស",
    category: "Royal Gold",
    tier: "VIP Custom",
    coupleEn: "Channara & Mealea",
    coupleKh: "ចាន់ណារ៉ា & មាលា",
    date: "27 December 2027",
    venue: "The Premier Centre Sen Sok",
    description:
      "Opulent champagne-gold foil embossing on rich obsidian silk with grand monogram seal and VIP concierge flow.",
    palette: {
      bg: "#171411",
      surface: "#231E18",
      accent: "#E1BE75",
      text: "#FBF5E8",
      border: "#B89246",
    },
    popular: true,
  },
  {
    id: "golden-palace",
    name: "Golden Palace",
    khmerName: "វិមានមាស",
    category: "Royal Gold",
    tier: "Premium",
    coupleEn: "Kosal & Dalis",
    coupleKh: "កុសល & ដាលីស",
    date: "16 January 2028",
    venue: "Garden City Hotel, Phnom Penh",
    description:
      "Luminous warm-gold archways, regal double borders, and dignified Khmer-English ceremony program layout.",
    palette: {
      bg: "#F6EFE1",
      surface: "#FFFDF8",
      accent: "#A88135",
      text: "#241D14",
      border: "#D4B370",
    },
  },
];

export const KEY_FEATURES: FeatureItem[] = [
  {
    id: "digital-rsvp",
    title: "Digital RSVP",
    khmerTitle: "ការបញ្ជាក់ការចូលរួម",
    description:
      "Collect guest confirmations, attendance headcounts, and heartfelt wedding wishes in real time from any phone.",
    highlight: "Live Guest Dashboard",
    iconName: "rsvp",
  },
  {
    id: "google-maps",
    title: "Google Maps Navigation",
    khmerTitle: "ផែនទីនាំផ្លូវ Google Maps",
    description:
      "One-tap GPS directions and venue pincards ensure every guest arrives effortlessly to both ceremony and banquet.",
    highlight: "One-Tap Directions",
    iconName: "maps",
  },
  {
    id: "background-music",
    title: "Background Music",
    khmerTitle: "តន្ត្រីកំដរពិធី",
    description:
      "Set a romantic atmosphere with traditional Khmer wedding melodies or acoustic ballads with gentle mute controls.",
    highlight: "Curated Soundtrack",
    iconName: "music",
  },
  {
    id: "photo-gallery",
    title: "Photo Gallery",
    khmerTitle: "កម្រងរូបភាពអនុស្សាវរីយ៍",
    description:
      "Showcase your pre-wedding portraits in an editorial masonry gallery with silky-smooth full-screen lightbox view.",
    highlight: "HD Lightbox View",
    iconName: "gallery",
  },
  {
    id: "countdown-timer",
    title: "Countdown Timer",
    khmerTitle: "នាឡិការាប់ថយក្រោយ",
    description:
      "Build anticipation with a live ticking countdown to your wedding morning plus instant Add-to-Calendar reminders.",
    highlight: "Calendar Sync Ready",
    iconName: "countdown",
  },
  {
    id: "khqr-gift",
    title: "KHQR Gift / Angpao",
    khmerTitle: "ចងដៃតាម KHQR",
    description:
      "Seamlessly embed your ABA or Bakong KHQR card so guests near and abroad can send blessings and gifts securely.",
    highlight: "ABA & Bakong Ready",
    iconName: "khqr",
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "basic",
    name: "Basic",
    khmerName: "កញ្ចប់ស្តង់ដារ",
    price: "$29",
    period: "one-time",
    description:
      "Everything you need for an elegant digital wedding invitation ready to share via Telegram & Messenger.",
    features: [
      { label: "Choice of Basic & Minimalist Templates", included: true },
      { label: "Bilingual Khmer & English Text", included: true },
      { label: "Google Maps Venue Navigation", included: true },
      { label: "Live Countdown Timer", included: true },
      { label: "Up to 8 Pre-Wedding Photos", included: true },
      { label: "Digital RSVP & Guest Wishes", included: true },
      { label: "KHQR Gift / Angpao Integration", included: false },
      { label: "Custom Background Music", included: false },
      { label: "Custom Domain & Bespoke Design", included: false },
    ],
    telegramText: "Hello E-Invite! I would like to order the Basic Package ($29).",
  },
  {
    id: "premium",
    name: "Premium",
    khmerName: "កញ្ចប់ប្រណីត",
    price: "$59",
    period: "one-time",
    badge: "Most Popular",
    featured: true,
    description:
      "Our signature luxury wedding suite with KHQR Angpao, background music, full RSVP analytics, and all styles.",
    features: [
      { label: "Access to All Luxury Templates", included: true },
      { label: "Bilingual Khmer & English + Guest Name URL", included: true },
      { label: "Google Maps for Ceremony & Reception", included: true },
      { label: "Live Countdown + Add to Calendar", included: true },
      { label: "Up to 25 HD Pre-Wedding Photos", included: true },
      { label: "Digital RSVP Dashboard & Export", included: true },
      { label: "KHQR Gift / Angpao (USD & KHR)", included: true },
      { label: "Custom Background Music Track", included: true },
      { label: "Custom Domain & Bespoke Design", included: false },
    ],
    telegramText:
      "Hello E-Invite! I would like to order the Premium Package ($59).",
  },
  {
    id: "vip",
    name: "VIP Custom",
    khmerName: "កញ្ចប់វីអាយភីពិសេស",
    price: "$119",
    period: "one-time",
    badge: "Bespoke Concierge",
    description:
      "Tailor-made art direction, custom domain name, unlimited gallery, and dedicated concierge setup within 24h.",
    features: [
      { label: "Bespoke Art Direction & Custom Crest", included: true },
      { label: "Personalized Guest Links (Unlimited)", included: true },
      { label: "Multi-Event Schedule & Google Maps", included: true },
      { label: "Live Countdown + Calendar & Reminders", included: true },
      { label: "Unlimited HD Photo & Video Gallery", included: true },
      { label: "Priority RSVP Dashboard + Seating Notes", included: true },
      { label: "Multi-Bank KHQR Gift / Angpao Suite", included: true },
      { label: "Custom Background Music & Intro Animation", included: true },
      { label: "Dedicated Custom Domain (.com) Included", included: true },
    ],
    telegramText:
      "Hello E-Invite! I would like to inquire about the VIP Custom Package ($119).",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How quickly will my digital wedding invitation be ready?",
    khmerQuestion: "តើធៀបការឌីជីថលនឹងរួចរាល់ក្នុងរយៈពេលប៉ុន្មាន?",
    answer:
      "Once you send your wedding details, couple photos, and selected template via Telegram, our team delivers your ready-to-share invitation within 12 to 24 hours (same-day rush available for VIP Custom).",
  },
  {
    question: "Can we personalize each link with the guest's name?",
    khmerQuestion: "តើអាចបង្ហាញឈ្មោះភ្ញៀវនីមួយៗលើធៀបការបានទេ?",
    answer:
      "Yes! With our Premium and VIP Custom packages, you get a built-in Guest Link Generator so every invite opens with a personal greeting such as 'គោរពអញ្ជើញ លោក ដារ៉ា និងភរិយា' or 'Dear Mr. & Mrs. Dara'.",
  },
  {
    question: "How does the KHQR Gift / Angpao integration work?",
    khmerQuestion: "តើមុខងារចងដៃតាម KHQR ដំណើរការយ៉ាងដូចម្តេច?",
    answer:
      "We embed your official ABA, ACLEDA, or Bakong KHQR image directly inside a dedicated Gift modal with a one-tap 'Save QR' button. All gifts transfer 100% directly to your bank account with zero commission.",
  },
  {
    question: "How long will our wedding invitation link stay online?",
    khmerQuestion: "តើតំណភ្ជាប់ធៀបការអាចបើកមើលបានរយៈពេលប៉ុន្មាន?",
    answer:
      "Your invitation stays live for 6 months (Basic) or 1 full year (Premium & VIP Custom) after your wedding date so friends and family can revisit your photos and wishes anytime.",
  },
  {
    question: "Can we update the schedule or add photos after publishing?",
    khmerQuestion: "តើអាចកែប្រែព័ត៌មាន ឬបន្ថែមរូបភាពក្រោយពេលបង្ហោះបានទេ?",
    answer:
      "Absolutely. You can sign in to the Couple Admin Dashboard or message our Telegram concierge anytime to update venue details, add new pre-wedding photos, or export your RSVP guest list.",
  },
];
