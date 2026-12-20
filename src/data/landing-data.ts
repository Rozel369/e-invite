import { formatShortDateEn } from "@/lib/date/format";

export type TemplateCategory =
  | "All"
  | "Traditional Khmer"
  | "Modern Minimalist"
  | "Floral Luxury"
  | "Royal Gold";

export interface WeddingTemplate {
  id: string;
  slug?: string;
  sortOrder?: number;
  name: string;
  khmerName: string;
  category: Exclude<TemplateCategory, "All">;
  tier: "Basic" | "Premium" | "VIP Custom";
  coupleEn: string;
  coupleKh: string;
  isoDate: string;
  date: string;
  venue: string;
  description: string;
  descriptionKh?: string;
  coverImage?: string;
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
  descriptionKh: string;
  highlight: string;
  highlightKh: string;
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
  khmerAnswer: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "All",
  "Traditional Khmer",
  "Modern Minimalist",
  "Floral Luxury",
  "Royal Gold",
];

// NOTE: All template couple names, venues, and demo photos are clearly marked samples.
// Max 2 templates carry `popular: true` (Angkor Heritage & Jardin de Rose).
// Khmer template names match their English names faithfully.
// Couple names consistently list Groom first with spaces around `&`.
export const WEDDING_TEMPLATES: WeddingTemplate[] = [
  {
    id: "angkor-heritage",
    slug: "angkor-heritage",
    sortOrder: 1,
    name: "Angkor Heritage",
    khmerName: "មរតកអង្គរ",
    category: "Traditional Khmer",
    tier: "Premium",
    coupleEn: "Sovann & Bopha",
    coupleKh: "សុវណ្ណ & បុប្ផា",
    isoDate: "2027-02-14",
    date: formatShortDateEn("2027-02-14"),
    venue: "Chroy Changvar Grand Hall, Phnom Penh",
    description:
      "Intricate Khmer Kbach corner frames paired with classical Moul calligraphy and warm temple-gold tones.",
    descriptionKh:
      "ស៊ុមក្បាច់ខ្មែរប្រពៃណី រួមបញ្ចូលជាមួយអក្សរមូលបុរាណ និងពណ៌មាសដ៏ស្រទន់។",
    coverImage: "/images/templates/angkor-heritage.jpg",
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
    slug: "romduol-silk",
    sortOrder: 2,
    name: "Romduol Silk",
    khmerName: "សូត្ររំដួល",
    category: "Traditional Khmer",
    tier: "Basic",
    coupleEn: "Vichea & Kanha",
    coupleKh: "វិជ្ជា & កញ្ញា",
    isoDate: "2027-03-22",
    date: formatShortDateEn("2027-03-22"),
    venue: "Koh Pich Convention Center, Phnom Penh",
    description:
      "Soft ivory Khmer silk backdrop adorned with delicate golden Romduol motifs and ceremonial bilingual layout.",
    descriptionKh:
      "ផ្ទៃសូត្រខ្មែរពណ៌ភ្លុកដំរី លម្អដោយក្បាច់ផ្ការំដួលពណ៌មាស និងទម្រង់ពីរភាសាដ៏ថ្លៃថ្នូរ។",
    coverImage: "/images/templates/romduol-silk.jpg",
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
    slug: "atelier-ivory",
    sortOrder: 3,
    name: "Atelier Ivory",
    khmerName: "វិចិត្រភ្លុកដំរី",
    category: "Modern Minimalist",
    tier: "Basic",
    coupleEn: "David & Sreynich",
    coupleKh: "ដេវីដ & ស្រីនិច្ច",
    isoDate: "2027-05-08",
    date: formatShortDateEn("2027-05-08"),
    venue: "Rosewood Phnom Penh",
    description:
      "Editorial magazine typography with generous whitespace, fine architectural hairlines, and serene balance.",
    descriptionKh:
      "ការរចនាពណ៌ភ្លុកដំរីបែបទស្សនាវដ្តី ស្រាលស្អាត មានតុល្យភាព និងទំនើប។",
    coverImage: "/images/templates/atelier-ivory.jpg",
    palette: {
      bg: "#FAF8F5",
      surface: "#FFFFFF",
      accent: "#8C7355",
      text: "#1C1B1A",
      border: "#E3DCD2",
    },
  },
  {
    id: "monochrome-vows",
    slug: "monochrome-vows",
    sortOrder: 4,
    name: "Monochrome Vows",
    khmerName: "ពាក្យសន្យាខ្មៅស",
    category: "Modern Minimalist",
    tier: "Premium",
    coupleEn: "Rithy & Maly",
    coupleKh: "ឫទ្ធី & ម៉ាលី",
    isoDate: "2027-06-19",
    date: formatShortDateEn("2027-06-19"),
    venue: "Hyatt Regency Phnom Penh",
    description:
      "Ultra-chic deep charcoal canvas with crisp serif contrast and minimalist interactive timeline cards.",
    descriptionKh:
      "ផ្ទៃពណ៌ធ្យូងខ្មៅប្រណីត បែបម៉ូណូក្រូម រួមជាមួយកាលវិភាគអាពាហ៍ពិពាហ៍ដ៏ទាន់សម័យ។",
    coverImage: "/images/templates/monochrome-vows.jpg",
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
    slug: "jardin-de-rose",
    sortOrder: 5,
    name: "Jardin de Rose",
    khmerName: "សួនផ្កាកុលាប",
    category: "Floral Luxury",
    tier: "Premium",
    coupleEn: "Piseth & Leakhena",
    coupleKh: "ពិសិដ្ឋ & លក្ខិណា",
    isoDate: "2027-11-11",
    date: formatShortDateEn("2027-11-11"),
    venue: "Sofitel Phnom Penh Phokeethra",
    description:
      "Romantic blush botanicals, soft watercolor petals, and flowing italic scripts designed for garden receptions.",
    descriptionKh:
      "សួនផ្កាកុលាបពណ៌ផ្កាឈូកស្រទន់ ស័ក្តិសមបំផុតសម្រាប់ពិធីមង្គលការក្នុងសួនច្បារ។",
    coverImage: "/images/templates/jardin-de-rose.jpg",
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
    slug: "blossom-peony",
    sortOrder: 6,
    name: "Blossom Peony",
    khmerName: "បុប្ផារីកស្រស់",
    category: "Floral Luxury",
    tier: "VIP Custom",
    coupleEn: "Narith & Socheata",
    coupleKh: "ណារិទ្ធ & សុជាតា",
    isoDate: "2027-12-05",
    date: formatShortDateEn("2027-12-05"),
    venue: "Raffles Hotel Le Royal",
    description:
      "Layered ivory parchment framed with champagne foliage, romantic arch framing, and bespoke crest monogram.",
    descriptionKh:
      "ក្រដាសភ្លុកដំរីលម្អដោយផ្កាបុប្ផារីកស្រស់ និងស្លឹកពណ៌សាំប៉ាញ ជាមួយនិមិត្តសញ្ញាផ្ទាល់ខ្លួន។",
    coverImage: "/images/templates/blossom-peony.jpg",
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
    slug: "imperial-champagne",
    sortOrder: 7,
    name: "Imperial Champagne",
    khmerName: "សាំប៉ាញរាជវង្ស",
    category: "Royal Gold",
    tier: "VIP Custom",
    coupleEn: "Channara & Mealea",
    coupleKh: "ចាន់ណារ៉ា & មាលា",
    isoDate: "2027-12-27",
    date: formatShortDateEn("2027-12-27"),
    venue: "The Premier Centre Sen Sok",
    description:
      "Opulent champagne-gold foil embossing on rich obsidian silk with grand monogram seal and VIP concierge flow.",
    descriptionKh:
      "ក្បាច់ពណ៌សាំប៉ាញមាសលើផ្ទៃសូត្រខ្មៅ ផ្តល់ភាពប្រណីតកម្រិតរាជវង្សសម្រាប់កញ្ចប់ VIP។",
    coverImage: "/images/templates/imperial-champagne.jpg",
    palette: {
      bg: "#171411",
      surface: "#231E18",
      accent: "#E1BE75",
      text: "#FBF5E8",
      border: "#B89246",
    },
  },
  {
    id: "golden-palace",
    slug: "golden-palace",
    sortOrder: 8,
    name: "Golden Palace",
    khmerName: "វិមានមាស",
    category: "Royal Gold",
    tier: "Premium",
    coupleEn: "Kosal & Dalis",
    coupleKh: "កុសល & ដាលីស",
    isoDate: "2028-01-16",
    date: formatShortDateEn("2028-01-16"),
    venue: "Garden City Hotel, Phnom Penh",
    description:
      "Luminous warm-gold archways, regal double borders, and dignified Khmer-English ceremony program layout.",
    descriptionKh:
      "ខ្លោងទ្វារមាសដ៏ភ្លឺចែងចាំង ស៊ុមពីរជាន់ និងទម្រង់កម្មវិធីមង្គលការដ៏ថ្លៃថ្នូរ។",
    coverImage: "/images/templates/golden-palace.jpg",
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
      "Collect guest confirmations, attendance headcounts, and heartfelt wedding wishes saved securely to your invitation's private list with CSV export by our studio.",
    descriptionKh:
      "ទទួលការបញ្ជាក់វត្តមាន ចំនួនភ្ញៀវ និងពាក្យជូនពរយ៉ាងមានរបៀប ព្រមទាំងអាចនាំចេញជាបញ្ជី CSV បាន។",
    highlight: "CSV Export Ready",
    highlightKh: "នាំចេញ CSV",
    iconName: "rsvp",
  },
  {
    id: "google-maps",
    title: "Google Maps Navigation",
    khmerTitle: "ផែនទីនាំផ្លូវ Google Maps",
    description:
      "Embedded Google Maps pin and one-tap GPS directions ensure every guest arrives effortlessly to both ceremony and banquet.",
    descriptionKh:
      "មានផែនទី Google Maps បង្កប់ផ្ទាល់ និងប៊ូតុងនាំផ្លូវចុចតែម្តង ជួយឱ្យភ្ញៀវទៅដល់ទីតាំងយ៉ាងងាយស្រួល។",
    highlight: "One-Tap Directions",
    highlightKh: "នាំផ្លូវចុចតែម្តង",
    iconName: "maps",
  },
  {
    id: "background-music",
    title: "Background Music (Premium+)",
    khmerTitle: "តន្ត្រីកំដរពិធី (Premium+)",
    description:
      "Set a romantic atmosphere with traditional Khmer wedding melodies or acoustic ballads with gentle play/pause controls.",
    descriptionKh:
      "បង្កើតបរិយាកាសរ៉ូមែនទិកជាមួយបទភ្លេងប្រពៃណីខ្មែរ ឬតន្ត្រីស្រទន់ ដែលមានប៊ូតុងបិទ/បើកងាយស្រួល។",
    highlight: "Premium & VIP",
    highlightKh: "Premium & VIP",
    iconName: "music",
  },
  {
    id: "photo-gallery",
    title: "Photo Gallery",
    khmerTitle: "កម្រងរូបភាពអនុស្សាវរីយ៍",
    description:
      "Showcase your pre-wedding portraits in an editorial masonry gallery with silky-smooth full-screen lightbox view.",
    descriptionKh:
      "បង្ហាញរូបថត Pre-Wedding យ៉ាងស្រស់ស្អាតក្នុងទម្រង់ Masonry និងអាចចុចពង្រីកមើលពេញអេក្រង់។",
    highlight: "HD Lightbox View",
    highlightKh: "ពង្រីកមើល HD",
    iconName: "gallery",
  },
  {
    id: "countdown-timer",
    title: "Countdown Timer",
    khmerTitle: "នាឡិការាប់ថយក្រោយ",
    description:
      "Build anticipation with a live ticking countdown to your wedding morning plus instant Add-to-Calendar reminders.",
    descriptionKh:
      "រាប់ថយក្រោយដល់ថ្ងៃសិរីមង្គលរបស់អ្នក ព្រមទាំងមានប៊ូតុងរក្សាទុកក្នុងប្រតិទិនភ្ញៀវ។",
    highlight: "Calendar Sync Ready",
    highlightKh: "រក្សាទុកប្រតិទិន",
    iconName: "countdown",
  },
  {
    id: "khqr-gift",
    title: "KHQR Blessing Gift (Premium+)",
    khmerTitle: "ចំណងដៃតាម KHQR (Premium+)",
    description:
      "Embed your official ABA or Bakong KHQR card so guests near and abroad can send blessings directly to your bank with zero studio commission (bank or network fees may apply).",
    descriptionKh:
      "បង្កប់កាត KHQR ផ្លូវការរបស់អ្នក ដើម្បីឱ្យភ្ញៀវផ្ញើចំណងដៃចូលគណនីផ្ទាល់។ ស្ទូឌីយោមិនយកកម្រៃជើងសារទេ (អាចមានកម្រៃធនាគារ ឬបណ្តាញទូទាត់)។",
    highlight: "Premium & VIP",
    highlightKh: "Premium & VIP",
    iconName: "khqr",
  },
];

// TODO(owner): Confirm exact hosting renewal fee (after 6/12 months) and VIP custom domain ownership/renewal cost.
export const PRICING_TIERS: PricingTier[] = [
  {
    id: "basic",
    name: "Basic",
    khmerName: "កញ្ចប់ Basic",
    price: "$29",
    period: "one-time",
    description:
      "Everything you need for an elegant digital wedding invitation ready to share via Telegram & Messenger.",
    features: [
      { label: "Basic Templates Only (Romduol Silk, Atelier Ivory)", included: true },
      { label: "Bilingual Khmer & English Text", included: true },
      { label: "Google Maps Venue Navigation", included: true },
      { label: "Live Countdown Timer", included: true },
      { label: "Up to 8 Pre-Wedding Photos (Masonry + Lightbox)", included: true },
      { label: "Digital RSVP & Studio CSV Guest List Export", included: true },
      { label: "6 Months Live Hosting After Wedding", included: true },
      { label: "KHQR Gift / Angpao Integration", included: false },
      { label: "Custom Background Music", included: false },
      { label: "Personalized Guest Name URL (?to=)", included: false },
      { label: "Custom Domain & Bespoke Design", included: false },
    ],
    telegramText: "Hello Anhcheunh! I would like to order the Basic Package ($29).",
  },
  {
    id: "premium",
    name: "Premium",
    khmerName: "កញ្ចប់ Premium",
    price: "$59",
    period: "one-time",
    badge: "Most Popular",
    featured: true,
    description:
      "Our signature wedding suite with KHQR gifts, background music, personalized ?to= guest links, and all Basic & Premium designs.",
    features: [
      { label: "Access to Basic & Premium Templates (excludes VIP)", included: true },
      { label: "Bilingual Khmer & English + Guest Name URL (?to=)", included: true },
      { label: "Google Maps for Ceremony & Reception", included: true },
      { label: "Live Countdown + Add to Calendar", included: true },
      { label: "Up to 25 HD Pre-Wedding Photos", included: true },
      { label: "Digital RSVP + Studio CSV Guest List Export", included: true },
      { label: "12 Months Live Hosting After Wedding", included: true },
      { label: "KHQR Gift / Angpao (USD & KHR)", included: true },
      { label: "Custom Background Music Track", included: true },
      { label: "Custom Domain & Bespoke Design", included: false },
    ],
    telegramText:
      "Hello Anhcheunh! I would like to order the Premium Package ($59).",
  },
  {
    id: "vip",
    name: "VIP Custom",
    khmerName: "កញ្ចប់ VIP Custom",
    price: "$119",
    period: "one-time",
    badge: "Bespoke Concierge",
    description:
      "All templates including VIP Custom exclusives, tailor-made art direction, Year-1 custom domain, unlimited gallery, and priority setup.",
    features: [
      { label: "All Templates (Basic, Premium & VIP Custom)", included: true },
      { label: "Bespoke Art Direction & Custom Crest", included: true },
      { label: "Personalized Guest Links (?to= Unlimited)", included: true },
      { label: "Multi-Event Schedule & Google Maps", included: true },
      { label: "Live Countdown + Calendar & Reminders", included: true },
      { label: "Unlimited HD Photo & Video Gallery", included: true },
      { label: "Priority RSVP Management & CSV Export", included: true },
      { label: "12 Months Live Hosting After Wedding", included: true },
      { label: "Multi-Bank KHQR Gift / Angpao Suite", included: true },
      { label: "Custom Background Music & Intro Animation", included: true },
      { label: "Custom Domain (.com) — Year 1 Included", included: true },
    ],
    telegramText:
      "Hello Anhcheunh! I would like to inquire about the VIP Custom Package ($119).",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How quickly will my digital wedding invitation be ready?",
    khmerQuestion: "តើធៀបការឌីជីថលនឹងរួចរាល់ក្នុងរយៈពេលប៉ុន្មាន?",
    answer:
      "Once you send your wedding details, couple photos, and selected template via Telegram, our team delivers your ready-to-share invitation within 12 to 24 hours (same-day rush available for VIP Custom).",
    khmerAnswer:
      "បន្ទាប់ពីអ្នកផ្ញើព័ត៌មានអាពាហ៍ពិពាហ៍ រូបថត និងគំរូដែលបានជ្រើសរើសតាម Telegram ក្រុមការងារយើងខ្ញុំនឹងរៀបចំរួចរាល់ក្នុងរយៈពេល ១២ ដល់ ២៤ ម៉ោង។",
  },
  {
    question: "Can we personalize each link with the guest's name?",
    khmerQuestion: "តើអាចបង្ហាញឈ្មោះភ្ញៀវនីមួយៗលើធៀបការបានទេ?",
    answer:
      "Yes! With our Premium and VIP Custom packages, your live invitation URL supports `?to=` personalization so every link opens with a greeting such as 'គោរពអញ្ជើញ លោក ដារ៉ា និងភរិយា' or 'Dear Mr. & Mrs. Dara'.",
    khmerAnswer:
      "បាន! សម្រាប់កញ្ចប់ Premium និង VIP Custom តំណភ្ជាប់ធៀបការរបស់អ្នកអាចបន្ថែម `?to=` ដើម្បីបង្ហាញឈ្មោះភ្ញៀវផ្ទាល់ខ្លួននៅលើក្របធៀបការ។",
  },
  {
    question: "How does the KHQR blessing gift feature work?",
    khmerQuestion: "តើមុខងារចំណងដៃតាម KHQR ដំណើរការយ៉ាងដូចម្តេច?",
    answer:
      "Available on Premium and VIP Custom packages: we embed your official ABA, ACLEDA, or Bakong KHQR image directly inside a dedicated Gift modal. Gifts go straight to your bank account — our studio charges zero commission (bank or network fees may apply).",
    khmerAnswer:
      "មាននៅក្នុងកញ្ចប់ Premium និង VIP Custom៖ យើងខ្ញុំដាក់រូប KHQR ផ្លូវការរបស់អ្នកផ្ទាល់ក្នុងផ្ទាំងចំណងដៃ។ ស្ទូឌីយោមិនយកកម្រៃជើងសារទេ (អាចមានកម្រៃធនាគារ ឬបណ្តាញទូទាត់)។",
  },
  {
    question: "How long will our wedding invitation link stay online?",
    khmerQuestion: "តើតំណភ្ជាប់ធៀបការអាចបើកមើលបានរយៈពេលប៉ុន្មាន?",
    answer:
      "Your invitation stays live for 6 months (Basic) or 12 months (Premium & VIP Custom) after your wedding date. Contact us on Telegram if you would like to renew hosting beyond the included period.",
    khmerAnswer:
      "ធៀបការរបស់អ្នកនឹងដំណើរការរយៈពេល ៦ ខែ (Basic) ឬ ១២ ខែ (Premium និង VIP Custom) ក្រោយថ្ងៃរៀបការ។ សូមទាក់ទងមកយើងខ្ញុំតាម Telegram ប្រសិនបើចង់បន្តសុពលភាព។",
  },
  {
    question: "Can we update the schedule, add photos, or export RSVPs?",
    khmerQuestion: "តើអាចកែប្រែព័ត៌មាន បន្ថែមរូបភាព ឬទាញយកបញ្ជី RSVP បានទេ?",
    answer:
      "Yes! Simply message our Telegram concierge anytime to update venue details or add pre-wedding photos. All RSVP responses are stored securely in our private studio database, and our team sends you an updated CSV guest list on request.",
    khmerAnswer:
      "បាន! អ្នកអាចផ្ញើសារមកកាន់ក្រុមការងារយើងខ្ញុំតាម Telegram គ្រប់ពេលដើម្បីកែប្រែព័ត៌មាន ឬបន្ថែមរូបភាព។ ទិន្នន័យ RSVP ត្រូវបានរក្សាទុកដោយសុវត្ថិភាព ហើយក្រុមការងារនឹងផ្ញើបញ្ជី CSV ជូនអ្នកពេលត្រូវការ។",
  },
];
