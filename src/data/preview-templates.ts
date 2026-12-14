export type PreviewSlug = "royal-khmer" | "modern-minimal" | "floral-romance";

export interface SampleCouple {
  id: string;
  groomEn: string;
  brideEn: string;
  groomKh: string;
  brideKh: string;
  monogram: string;
  dateDisplay: string;
  isoStart: string;
  isoEnd: string;
  khmerDate: string;
  parentsGroom: string;
  parentsBride: string;
  bankAccountUsd: string;
  bankAccountKhr: string;
}

export interface StoryMilestone {
  year: string;
  title: string;
  khmerTitle: string;
  description: string;
}

export interface ScheduleEvent {
  id: string;
  time: string;
  title: string;
  khmerTitle: string;
  location: string;
  description: string;
  startUtc: string;
  endUtc: string;
}

export interface PreviewTemplateConfig {
  slug: PreviewSlug;
  name: string;
  khmerName: string;
  tagline: string;
  coverStyle: "curtain" | "envelope" | "arch";
  tier: "Basic" | "Premium" | "VIP Custom";
  defaultCoupleId: string;
  venueName: string;
  venueAddress: string;
  mapEmbedUrl: string;
  mapDirectUrl: string;
  musicTrack: string;
  theme: {
    pageBg: string;
    surfaceBg: string;
    cardBg: string;
    accent: string;
    accentSoft: string;
    text: string;
    muted: string;
    border: string;
    buttonBg: string;
    buttonText: string;
    isDark: boolean;
  };
  story: StoryMilestone[];
  schedule: ScheduleEvent[];
}

export interface GuestWish {
  id: string;
  name: string;
  status: "attending" | "declined";
  guests: number;
  message: string;
  timestamp: string;
}

export const SAMPLE_COUPLES: SampleCouple[] = [
  {
    id: "sokha-virak",
    groomEn: "Virak",
    brideEn: "Sokha",
    groomKh: "វិរៈ",
    brideKh: "សុខា",
    monogram: "V & S",
    dateDisplay: "Sunday, 14 February 2027",
    isoStart: "20270214T000000Z",
    isoEnd: "20270214T140000Z",
    khmerDate: "ថ្ងៃអាទិត្យ ទី១៤ ខែកុម្ភៈ ឆ្នាំ២០២៧",
    parentsGroom: "Mr. Chan Sovann & Mrs. Keo Malis",
    parentsBride: "Mr. Lim Dara & Mrs. Meas Sreyneang",
    bankAccountUsd: "001 889 452",
    bankAccountKhr: "001 889 453",
  },
  {
    id: "dara-bopha",
    groomEn: "Dara",
    brideEn: "Bopha",
    groomKh: "ដារ៉ា",
    brideKh: "បុប្ផា",
    monogram: "D & B",
    dateDisplay: "Saturday, 20 March 2027",
    isoStart: "20270320T000000Z",
    isoEnd: "20270320T140000Z",
    khmerDate: "ថ្ងៃសៅរ៍ ទី២០ ខែមីនា ឆ្នាំ២០២៧",
    parentsGroom: "Mr. Heng Piseth & Mrs. Nhem Leakhena",
    parentsBride: "Mr. Sok Vichea & Mrs. Tan Kanha",
    bankAccountUsd: "002 514 908",
    bankAccountKhr: "002 514 909",
  },
  {
    id: "david-sreynich",
    groomEn: "David",
    brideEn: "Sreynich",
    groomKh: "ដេវីដ",
    brideKh: "ស្រីនិច្ច",
    monogram: "D & S",
    dateDisplay: "Sunday, 08 May 2027",
    isoStart: "20270508T000000Z",
    isoEnd: "20270508T140000Z",
    khmerDate: "ថ្ងៃអាទិត្យ ទី០៨ ខែឧសភា ឆ្នាំ២០២៧",
    parentsGroom: "Mr. Thomas Chen & Mrs. Elena Chen",
    parentsBride: "Mr. Ouk Narith & Mrs. Chhim Socheata",
    bankAccountUsd: "003 772 190",
    bankAccountKhr: "003 772 191",
  },
];

export const INITIAL_WISHES: GuestWish[] = [
  {
    id: "w-1",
    name: "Sophea & Ratanak",
    status: "attending",
    guests: 2,
    message:
      "សូមជូនពរគូស្វាមីភរិយាថ្មី ជួបតែសេចក្តីសុខ សុភមង្គល និងស្រឡាញ់គ្នាជារៀងរហូត! Can't wait to celebrate with you both.",
    timestamp: "2 hours ago",
  },
  {
    id: "w-2",
    name: "Dr. Vanna Pich",
    status: "attending",
    guests: 3,
    message:
      "Wishing you a lifetime of love, harmony, and cherished memories together.",
    timestamp: "Yesterday",
  },
  {
    id: "w-3",
    name: "Maly & Family",
    status: "declined",
    guests: 1,
    message:
      "So sorry we are overseas that week, sending our warmest blessings via KHQR!",
    timestamp: "2 days ago",
  },
];

export const PREVIEW_TEMPLATES: Record<PreviewSlug, PreviewTemplateConfig> = {
  "royal-khmer": {
    slug: "royal-khmer",
    name: "Royal Khmer",
    khmerName: "មរតករាជវង្សខ្មែរ",
    tagline: "Opulent temple gold & obsidian silk with Khmer Kbach frames",
    coverStyle: "curtain",
    tier: "VIP Custom",
    defaultCoupleId: "sokha-virak",
    venueName: "Sofitel Phnom Penh Phokeethra",
    venueAddress: "26 Old August Site, Sothearos Blvd, Phnom Penh",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=104.926%2C11.546%2C104.940%2C11.557&layer=mapnik&marker=11.5517%2C104.9331",
    mapDirectUrl:
      "https://www.google.com/maps/search/?api=1&query=Sofitel+Phnom+Penh+Phokeethra",
    musicTrack: "Phnom Penh Golden Serenade",
    theme: {
      pageBg: "#17120E",
      surfaceBg: "#211A14",
      cardBg: "#2A2119",
      accent: "#DFBE78",
      accentSoft: "rgba(223, 190, 120, 0.14)",
      text: "#FAF4E8",
      muted: "#C3B49E",
      border: "rgba(223, 190, 120, 0.32)",
      buttonBg: "#DFBE78",
      buttonText: "#17120E",
      isDark: true,
    },
    story: [
      {
        year: "2022",
        title: "First Encounter",
        khmerTitle: "ជួបគ្នាដំបូង",
        description:
          "A chance meeting over evening tea along the riverside in Phnom Penh sparked a conversation that lasted until midnight.",
      },
      {
        year: "2024",
        title: "Journey Together",
        khmerTitle: "ដំណើរស្នេហា",
        description:
          "From sunrise at Angkor Wat to quiet weekends in Kampot, every chapter deepened our promise to walk side by side.",
      },
      {
        year: "2026",
        title: "The Proposal",
        khmerTitle: "ពិធីសុំរៀបការ",
        description:
          "Surrounded by family blessings and warm candlelight, a simple 'Yes' began our forever.",
      },
    ],
    schedule: [
      {
        id: "rk-morning",
        time: "07:00 AM",
        title: "Traditional Khmer Procession & Blessing",
        khmerTitle: "ពិធីហែជំនូន និងសូត្រមន្តចម្រើនព្រះបរិត្ត",
        location: "Bride's Family Residence, Bassac Lane",
        description:
          "Hae Chamnoun procession, ancestral homage, sacred hair-cutting blessing, and red-thread knot tying.",
        startUtc: "20270214T000000Z",
        endUtc: "20270214T043000Z",
      },
      {
        id: "rk-evening",
        time: "05:30 PM",
        title: "Grand Royal Banquet",
        khmerTitle: "ពិសាភោជនាហារពេលល្ងាច",
        location: "Grand Ballroom, Sofitel Phnom Penh Phokeethra",
        description:
          "Champagne reception, couple grand entrance, dinner banquet, and traditional Romvong celebration.",
        startUtc: "20270214T103000Z",
        endUtc: "20270214T150000Z",
      },
    ],
  },

  "modern-minimal": {
    slug: "modern-minimal",
    name: "Modern Minimal",
    khmerName: "សាមញ្ញទំនើបប្រណីត",
    tagline: "Editorial alabaster typography with refined architectural poise",
    coverStyle: "envelope",
    tier: "Basic",
    defaultCoupleId: "david-sreynich",
    venueName: "Rosewood Phnom Penh",
    venueAddress: "Vattanac Capital Tower, 66 Monivong Blvd, Phnom Penh",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=104.912%2C11.568%2C104.925%2C11.578&layer=mapnik&marker=11.5730%2C104.9189",
    mapDirectUrl:
      "https://www.google.com/maps/search/?api=1&query=Rosewood+Phnom+Penh",
    musicTrack: "Nocturne in Ivory (Solo Piano)",
    theme: {
      pageBg: "#FAF8F5",
      surfaceBg: "#F3EFE9",
      cardBg: "#FFFFFF",
      accent: "#8C7355",
      accentSoft: "rgba(140, 115, 85, 0.10)",
      text: "#1C1B1A",
      muted: "#6B655E",
      border: "rgba(28, 27, 26, 0.12)",
      buttonBg: "#1C1B1A",
      buttonText: "#FAF8F5",
      isDark: false,
    },
    story: [
      {
        year: "01 • 2023",
        title: "Coffee & Architecture",
        khmerTitle: "ការជួបគ្នាដោយចៃដន្យ",
        description:
          "Two creative minds sharing a quiet table at a BKK1 café, discovering a shared love for timeless design.",
      },
      {
        year: "02 • 2025",
        title: "Building a Home",
        khmerTitle: "សាងសង់អនាគត",
        description:
          "Countless flights, late-night sketches, and Sunday mornings taught us that home is wherever we are together.",
      },
      {
        year: "03 • 2026",
        title: "Forever Begins",
        khmerTitle: "ការចាប់ផ្តើមជីវិតគូ",
        description:
          "An intimate rooftop sunset above the Mekong where we promised each other a lifetime of calm and joy.",
      },
    ],
    schedule: [
      {
        id: "mm-morning",
        time: "07:30 AM",
        title: "Morning Tea & Khmer Ceremony",
        khmerTitle: "ពិធីមង្គលការពេលព្រឹក",
        location: "The Pavilion, Rosewood Phnom Penh",
        description:
          "Intimate family ceremony, tea tribute to elders, and traditional Khmer blessing.",
        startUtc: "20270508T003000Z",
        endUtc: "20270508T043000Z",
      },
      {
        id: "mm-evening",
        time: "06:00 PM",
        title: "Skyline Cocktail & Dinner",
        khmerTitle: "ពិធីជប់លៀងអាហារពេលល្ងាច",
        location: "Sora Skybar & Salon, Level 37",
        description:
          "Sunset cocktails overlooking Phnom Penh followed by a curated five-course wedding dinner.",
        startUtc: "20270508T110000Z",
        endUtc: "20270508T153000Z",
      },
    ],
  },

  "floral-romance": {
    slug: "floral-romance",
    name: "Floral Romance",
    khmerName: "សួនផ្ការ៉ូមែនទិក",
    tagline: "Soft rose-blush botanicals, arched frames & romantic warmth",
    coverStyle: "arch",
    tier: "Premium",
    defaultCoupleId: "dara-bopha",
    venueName: "Raffles Hotel Le Royal",
    venueAddress: "92 Rukhak Vithei Daun Penh, Sangkat Wat Phnom",
    mapEmbedUrl:
      "https://www.openstreetmap.org/export/embed.html?bbox=104.912%2C11.571%2C104.924%2C11.581&layer=mapnik&marker=11.5761%2C104.9182",
    mapDirectUrl:
      "https://www.google.com/maps/search/?api=1&query=Raffles+Hotel+Le+Royal+Phnom+Penh",
    musicTrack: "Jardin de Rose (Acoustic Strings)",
    theme: {
      pageBg: "#FDF6F3",
      surfaceBg: "#F7EAE4",
      cardBg: "#FFFFFF",
      accent: "#B57863",
      accentSoft: "rgba(181, 120, 99, 0.12)",
      text: "#352622",
      muted: "#7A645D",
      border: "rgba(181, 120, 99, 0.28)",
      buttonBg: "#B57863",
      buttonText: "#FFFDFB",
      isDark: false,
    },
    story: [
      {
        year: "2021",
        title: "Blooming Friendship",
        khmerTitle: "មិត្តភាពដ៏ផ្អែមល្ហែម",
        description:
          "We met under the frangipani trees at a friend's garden celebration and immediately felt a kindred warmth.",
      },
      {
        year: "2023",
        title: "Falling in Love",
        khmerTitle: "ចំណងស្នេហ៍រឹងមាំ",
        description:
          "Through rainy season walks and handwritten notes, our friendship blossomed into a love full of grace.",
      },
      {
        year: "2026",
        title: "Under the Garden Arch",
        khmerTitle: "ពាក្យសន្យាដ៏ស្មោះត្រង់",
        description:
          "Beneath a canopy of white peonies and golden fairy lights, we chose each other for every season ahead.",
      },
    ],
    schedule: [
      {
        id: "fr-morning",
        time: "07:00 AM",
        title: "Garden Blessing & Khmer Rituals",
        khmerTitle: "ពិធីសែនព្រេន និងចងដៃ",
        location: "Royal Courtyard, Raffles Hotel Le Royal",
        description:
          "Traditional procession through the colonial gardens, floral blessing, and sacred wrist-tying ceremony.",
        startUtc: "20270320T000000Z",
        endUtc: "20270320T043000Z",
      },
      {
        id: "fr-evening",
        time: "05:30 PM",
        title: "Candlelit Botanical Reception",
        khmerTitle: "ភោជនាហារពេលល្ងាចក្រោមពន្លឺទៀន",
        location: "Le Grand Ballroom, Raffles Hotel Le Royal",
        description:
          "String quartet welcome, floral banquet dinner, cake cutting, and evening dancing under the stars.",
        startUtc: "20270320T103000Z",
        endUtc: "20270320T150000Z",
      },
    ],
  },
};

export const PREVIEW_SLUGS: PreviewSlug[] = [
  "royal-khmer",
  "modern-minimal",
  "floral-romance",
];

export function isValidPreviewSlug(slug: string): slug is PreviewSlug {
  return slug in PREVIEW_TEMPLATES;
}

export function mapLandingCategoryToPreviewSlug(
  category: string
): PreviewSlug {
  switch (category) {
    case "Traditional Khmer":
    case "Royal Gold":
      return "royal-khmer";
    case "Modern Minimalist":
      return "modern-minimal";
    case "Floral Luxury":
      return "floral-romance";
    default:
      return "royal-khmer";
  }
}
