import {
  buildGoogleMapsDirectUrl,
  buildGoogleMapsEmbedUrl,
  formatWeddingDateEn,
  formatWeddingDateKh,
  toCompactIsoDate,
} from "@/lib/date/format";

export type PreviewSlug =
  | "angkor-heritage"
  | "romduol-silk"
  | "atelier-ivory"
  | "monochrome-vows"
  | "jardin-de-rose"
  | "blossom-peony"
  | "imperial-champagne"
  | "golden-palace";

export const LEGACY_PREVIEW_REDIRECTS: Record<string, PreviewSlug> = {
  "royal-khmer": "angkor-heritage",
  "modern-minimal": "atelier-ivory",
  "floral-romance": "jardin-de-rose",
};

export interface DemoGalleryPhoto {
  id: string;
  src: string;
  alt: string;
  captionKh: string;
  captionEn: string;
  aspect: "portrait" | "landscape" | "square";
}

export interface SampleCouple {
  id: string;
  groomEn: string;
  brideEn: string;
  groomKh: string;
  brideKh: string;
  monogram: string;
  isoDate: string;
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
  category:
    | "Traditional Khmer"
    | "Modern Minimalist"
    | "Floral Luxury"
    | "Royal Gold";
  tagline: string;
  coverStyle: "curtain" | "envelope" | "arch";
  tier: "Basic" | "Premium" | "VIP Custom";
  defaultCoupleId: string;
  coverImage: string;
  venueName: string;
  venueAddress: string;
  mapEmbedUrl: string;
  mapDirectUrl: string;
  musicTrack: string;
  gallery: DemoGalleryPhoto[];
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

// Clearly labelled editorial still-life demo gallery visuals (zero fake client photos)
export const DEMO_GALLERY_PHOTOS: DemoGalleryPhoto[] = [
  {
    id: "g-rings",
    src: "/images/gallery/demo-rings.jpg",
    alt: "Demo editorial photo of gold wedding bands on ivory silk",
    captionKh: "រូបភាពគំរូ • ចិញ្ចៀនអាពាហ៍ពិពាហ៍",
    captionEn: "Demo Photo • Wedding Bands on Silk",
    aspect: "portrait",
  },
  {
    id: "g-banquet",
    src: "/images/gallery/demo-banquet.jpg",
    alt: "Demo editorial photo of candlelit wedding banquet table",
    captionKh: "រូបភាពគំរូ • តុភោជនាហារពេលល្ងាច",
    captionEn: "Demo Photo • Candlelit Banquet Table",
    aspect: "landscape",
  },
  {
    id: "g-bouquet",
    src: "/images/gallery/demo-bouquet.jpg",
    alt: "Demo editorial photo of bridal bouquet with white roses",
    captionKh: "រូបភាពគំរូ • បាច់ផ្កាកូនក្រមុំ",
    captionEn: "Demo Photo • Bridal Garden Bouquet",
    aspect: "portrait",
  },
  {
    id: "g-garland",
    src: "/images/gallery/demo-garland.jpg",
    alt: "Demo editorial photo of traditional Khmer jasmine and marigold garlands",
    captionKh: "រូបភាពគំរូ • ផ្កាកម្រងមង្គលខ្មែរ",
    captionEn: "Demo Photo • Traditional Floral Garland",
    aspect: "square",
  },
  {
    id: "g-toast",
    src: "/images/gallery/demo-toast.jpg",
    alt: "Demo editorial photo of champagne coupes beside golden lanterns",
    captionKh: "រូបភាពគំរូ • ពិធីអបអរពេលល្ងាច",
    captionEn: "Demo Photo • Evening Lantern Toast",
    aspect: "portrait",
  },
];

function makeSampleCouple(params: {
  id: string;
  groomEn: string;
  brideEn: string;
  groomKh: string;
  brideKh: string;
  isoDate: string;
  parentsGroom: string;
  parentsBride: string;
}): SampleCouple {
  const compact = toCompactIsoDate(params.isoDate);
  const monogram = `${params.groomEn[0]} & ${params.brideEn[0]}`;
  return {
    id: params.id,
    groomEn: params.groomEn,
    brideEn: params.brideEn,
    groomKh: params.groomKh,
    brideKh: params.brideKh,
    monogram,
    isoDate: params.isoDate,
    dateDisplay: formatWeddingDateEn(params.isoDate),
    isoStart: `${compact}T000000Z`,
    isoEnd: `${compact}T140000Z`,
    khmerDate: formatWeddingDateKh(params.isoDate),
    parentsGroom: params.parentsGroom,
    parentsBride: params.parentsBride,
    bankAccountUsd: "DEMO • 000 000 000",
    bankAccountKhr: "DEMO • 000 000 000",
  };
}

// One exact-match demo couple per template card (weekdays ALWAYS computed from isoDate!)
export const SAMPLE_COUPLES: SampleCouple[] = [
  makeSampleCouple({
    id: "sovann-bopha",
    groomEn: "Sovann",
    brideEn: "Bopha",
    groomKh: "សុវណ្ណ",
    brideKh: "បុប្ផា",
    isoDate: "2027-02-14",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "vichea-kanha",
    groomEn: "Vichea",
    brideEn: "Kanha",
    groomKh: "វិជ្ជា",
    brideKh: "កញ្ញា",
    isoDate: "2027-03-22",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "david-sreynich",
    groomEn: "David",
    brideEn: "Sreynich",
    groomKh: "ដេវីដ",
    brideKh: "ស្រីនិច្ច",
    isoDate: "2027-05-08", // Computed -> Saturday, 08 May 2027
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "rithy-maly",
    groomEn: "Rithy",
    brideEn: "Maly",
    groomKh: "ឫទ្ធី",
    brideKh: "ម៉ាលី",
    isoDate: "2027-06-19",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "piseth-leakhena",
    groomEn: "Piseth",
    brideEn: "Leakhena",
    groomKh: "ពិសិដ្ឋ",
    brideKh: "លក្ខិណា",
    isoDate: "2027-11-11",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "narith-socheata",
    groomEn: "Narith",
    brideEn: "Socheata",
    groomKh: "ណារិទ្ធ",
    brideKh: "សុជាតា",
    isoDate: "2027-12-05",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "channara-mealea",
    groomEn: "Channara",
    brideEn: "Mealea",
    groomKh: "ចាន់ណារ៉ា",
    brideKh: "មាលា",
    isoDate: "2027-12-27",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
  makeSampleCouple({
    id: "kosal-dalis",
    groomEn: "Kosal",
    brideEn: "Dalis",
    groomKh: "កុសល",
    brideKh: "ដាលីស",
    isoDate: "2028-01-16",
    parentsGroom: "Demo Groom Parents (Sample)",
    parentsBride: "Demo Bride Parents (Sample)",
  }),
];

export const INITIAL_DEMO_WISHES: GuestWish[] = [
  {
    id: "demo-1",
    name: "Sample Guest A (Demo)",
    status: "attending",
    guests: 2,
    message:
      "សូមជូនពរគូស្វាមីភរិយាថ្មី ជួបតែសេចក្តីសុខ និងសុភមង្គលជារៀងរហូត! (Sample wish)",
    timestamp: "Demo entry",
  },
  {
    id: "demo-2",
    name: "Sample Guest B (Demo)",
    status: "declined",
    guests: 0,
    message:
      "Sending our warmest blessings from abroad! (Sample wish)",
    timestamp: "Demo entry",
  },
];

function makeSchedule(
  prefix: string,
  isoDate: string,
  venueName: string,
  morningTitle: string,
  eveningTitle: string
): ScheduleEvent[] {
  const c = toCompactIsoDate(isoDate);
  return [
    {
      id: `${prefix}-morning`,
      time: "07:00 AM",
      title: morningTitle,
      khmerTitle: "ពិធីហែជំនូន និងសូត្រមន្តចម្រើនព្រះបរិត្ត",
      location: `Family Pavilion • ${venueName}`,
      description:
        "Traditional Hae Chamnoun procession, ancestral homage, sacred hair-cutting blessing, and wrist-tying ceremony.",
      startUtc: `${c}T000000Z`,
      endUtc: `${c}T043000Z`,
    },
    {
      id: `${prefix}-evening`,
      time: "05:30 PM",
      title: eveningTitle,
      khmerTitle: "ពិសាភោជនាហារពេលល្ងាច",
      location: `Grand Ballroom • ${venueName}`,
      description:
        "Welcome reception, couple grand entrance, dinner banquet, and evening celebration.",
      startUtc: `${c}T103000Z`,
      endUtc: `${c}T150000Z`,
    },
  ];
}

const DEFAULT_STORY: StoryMilestone[] = [
  {
    year: "2022",
    title: "First Encounter",
    khmerTitle: "ជួបគ្នាដំបូង",
    description:
      "Sample story milestone — customize with how the couple first met.",
  },
  {
    year: "2024",
    title: "Journey Together",
    khmerTitle: "ដំណើរស្នេហា",
    description:
      "Sample story milestone — highlight favorite travels and memories shared.",
  },
  {
    year: "2026",
    title: "The Proposal",
    khmerTitle: "ពិធីសុំរៀបការ",
    description:
      "Sample story milestone — share the moment you promised forever.",
  },
];

export const PREVIEW_TEMPLATES: Record<PreviewSlug, PreviewTemplateConfig> = {
  "angkor-heritage": {
    slug: "angkor-heritage",
    name: "Angkor Heritage",
    khmerName: "មរតកអង្គរ",
    category: "Traditional Khmer",
    tagline:
      "Intricate Khmer Kbach corner frames paired with classical Moul calligraphy and warm temple-gold tones.",
    coverStyle: "curtain",
    tier: "Premium",
    defaultCoupleId: "sovann-bopha",
    coverImage: "/images/templates/angkor-heritage.jpg",
    venueName: "Chroy Changvar Grand Hall, Phnom Penh",
    venueAddress: "Chroy Changvar Peninsula, Phnom Penh, Cambodia",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("Chroy Changvar Phnom Penh"),
    mapDirectUrl: buildGoogleMapsDirectUrl("Chroy Changvar Phnom Penh"),
    musicTrack: "Golden Serenade (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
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
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "ah",
      "2027-02-14",
      "Chroy Changvar Grand Hall",
      "Traditional Khmer Procession & Blessing",
      "Grand Khmer Banquet"
    ),
  },

  "romduol-silk": {
    slug: "romduol-silk",
    name: "Romduol Silk",
    khmerName: "សូត្ររំដួល",
    category: "Traditional Khmer",
    tagline:
      "Soft ivory Khmer silk backdrop adorned with delicate golden Romduol motifs and ceremonial bilingual layout.",
    coverStyle: "curtain",
    tier: "Basic",
    defaultCoupleId: "vichea-kanha",
    coverImage: "/images/templates/romduol-silk.jpg",
    venueName: "Koh Pich Convention Center, Phnom Penh",
    venueAddress: "Koh Pich (Diamond Island), Sangkat Tonle Bassac, Phnom Penh",
    mapEmbedUrl: buildGoogleMapsEmbedUrl(
      "Koh Pich Convention and Exhibition Center Phnom Penh"
    ),
    mapDirectUrl: buildGoogleMapsDirectUrl(
      "Koh Pich Convention and Exhibition Center Phnom Penh"
    ),
    musicTrack: "No music in Basic tier",
    gallery: DEMO_GALLERY_PHOTOS.slice(0, 4),
    theme: {
      pageBg: "#FBF6EC",
      surfaceBg: "#F4ECDC",
      cardBg: "#FFFFFF",
      accent: "#9E7730",
      accentSoft: "rgba(184, 142, 68, 0.12)",
      text: "#2A2118",
      muted: "#6E5E49",
      border: "rgba(184, 142, 68, 0.32)",
      buttonBg: "#2A2118",
      buttonText: "#FBF6EC",
      isDark: false,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "rs",
      "2027-03-22",
      "Koh Pich Convention Center",
      "Morning Khmer Ceremony",
      "Evening Wedding Reception"
    ),
  },

  "atelier-ivory": {
    slug: "atelier-ivory",
    name: "Atelier Ivory",
    khmerName: "សាមញ្ញទំនើប",
    category: "Modern Minimalist",
    tagline:
      "Editorial magazine typography with generous whitespace, fine architectural hairlines, and serene balance.",
    coverStyle: "envelope",
    tier: "Basic",
    defaultCoupleId: "david-sreynich",
    coverImage: "/images/templates/atelier-ivory.jpg",
    venueName: "Rosewood Phnom Penh",
    venueAddress: "Vattanac Capital Tower, 66 Monivong Blvd, Phnom Penh",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("Rosewood Phnom Penh"),
    mapDirectUrl: buildGoogleMapsDirectUrl("Rosewood Phnom Penh"),
    musicTrack: "No music in Basic tier",
    gallery: DEMO_GALLERY_PHOTOS.slice(0, 4),
    theme: {
      pageBg: "#FAF8F5",
      surfaceBg: "#F3EFE9",
      cardBg: "#FFFFFF",
      accent: "#8C7355",
      accentSoft: "rgba(140, 115, 85, 0.10)",
      text: "#1C1B1A",
      muted: "#6B655E",
      border: "rgba(28, 27, 26, 0.14)",
      buttonBg: "#1C1B1A",
      buttonText: "#FAF8F5",
      isDark: false,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "ai",
      "2027-05-08",
      "Rosewood Phnom Penh",
      "Morning Tea & Khmer Ceremony",
      "Skyline Cocktail & Dinner"
    ),
  },

  "monochrome-vows": {
    slug: "monochrome-vows",
    name: "Monochrome Vows",
    khmerName: "សន្យាស្នេហ៍",
    category: "Modern Minimalist",
    tagline:
      "Ultra-chic deep charcoal canvas with crisp serif contrast and minimalist interactive timeline cards.",
    coverStyle: "envelope",
    tier: "Premium",
    defaultCoupleId: "rithy-maly",
    coverImage: "/images/templates/monochrome-vows.jpg",
    venueName: "Hyatt Regency Phnom Penh",
    venueAddress: "55 Street 178, Sangkat Chey Chumnas, Phnom Penh",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("Hyatt Regency Phnom Penh"),
    mapDirectUrl: buildGoogleMapsDirectUrl("Hyatt Regency Phnom Penh"),
    musicTrack: "Nocturne in Charcoal (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
    theme: {
      pageBg: "#181818",
      surfaceBg: "#222120",
      cardBg: "#2A2826",
      accent: "#D6B77B",
      accentSoft: "rgba(214, 183, 123, 0.12)",
      text: "#F5F2EC",
      muted: "#B8B0A4",
      border: "rgba(214, 183, 123, 0.28)",
      buttonBg: "#D6B77B",
      buttonText: "#181818",
      isDark: true,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "mv",
      "2027-06-19",
      "Hyatt Regency Phnom Penh",
      "Minimalist Morning Ceremony",
      "Black-Tie Evening Reception"
    ),
  },

  "jardin-de-rose": {
    slug: "jardin-de-rose",
    name: "Jardin de Rose",
    khmerName: "សួនផ្កាកុលាប",
    category: "Floral Luxury",
    tagline:
      "Romantic blush botanicals, soft watercolor petals, and flowing italic scripts designed for garden receptions.",
    coverStyle: "arch",
    tier: "Premium",
    defaultCoupleId: "piseth-leakhena",
    coverImage: "/images/templates/jardin-de-rose.jpg",
    venueName: "Sofitel Phnom Penh Phokeethra",
    venueAddress: "26 Old August Site, Sothearos Blvd, Phnom Penh",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("Sofitel Phnom Penh Phokeethra"),
    mapDirectUrl: buildGoogleMapsDirectUrl("Sofitel Phnom Penh Phokeethra"),
    musicTrack: "Jardin de Rose (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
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
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "jr",
      "2027-11-11",
      "Sofitel Phnom Penh Phokeethra",
      "Garden Blessing & Khmer Rituals",
      "Candlelit Botanical Reception"
    ),
  },

  "blossom-peony": {
    slug: "blossom-peony",
    name: "Blossom Peony",
    khmerName: "ផ្កាព្យូនីប្រណីត",
    category: "Floral Luxury",
    tagline:
      "Layered ivory parchment framed with champagne foliage, romantic arch framing, and bespoke crest monogram.",
    coverStyle: "arch",
    tier: "VIP Custom",
    defaultCoupleId: "narith-socheata",
    coverImage: "/images/templates/blossom-peony.jpg",
    venueName: "Raffles Hotel Le Royal",
    venueAddress: "92 Rukhak Vithei Daun Penh, Sangkat Wat Phnom",
    mapEmbedUrl: buildGoogleMapsEmbedUrl(
      "Raffles Hotel Le Royal Phnom Penh"
    ),
    mapDirectUrl: buildGoogleMapsDirectUrl(
      "Raffles Hotel Le Royal Phnom Penh"
    ),
    musicTrack: "Champagne Peony Waltz (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
    theme: {
      pageBg: "#F8F3EC",
      surfaceBg: "#F1E8DC",
      cardBg: "#FFFDF9",
      accent: "#A67B43",
      accentSoft: "rgba(192, 147, 89, 0.14)",
      text: "#2C241E",
      muted: "#746558",
      border: "rgba(192, 147, 89, 0.34)",
      buttonBg: "#2C241E",
      buttonText: "#FFFDF9",
      isDark: false,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "bp",
      "2027-12-05",
      "Raffles Hotel Le Royal",
      "Royal Courtyard Ceremony",
      "Champagne Garden Banquet"
    ),
  },

  "imperial-champagne": {
    slug: "imperial-champagne",
    name: "Imperial Champagne",
    khmerName: "មាសរាជវង្ស",
    category: "Royal Gold",
    tagline:
      "Opulent champagne-gold foil embossing on rich obsidian silk with grand monogram seal and VIP concierge flow.",
    coverStyle: "curtain",
    tier: "VIP Custom",
    defaultCoupleId: "channara-mealea",
    coverImage: "/images/templates/imperial-champagne.jpg",
    venueName: "The Premier Centre Sen Sok",
    venueAddress: "Sen Sok District, Phnom Penh, Cambodia",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("The Premier Centre Sen Sok Phnom Penh"),
    mapDirectUrl: buildGoogleMapsDirectUrl("The Premier Centre Sen Sok Phnom Penh"),
    musicTrack: "Imperial Gold Prelude (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
    theme: {
      pageBg: "#14110E",
      surfaceBg: "#1E1914",
      cardBg: "#262018",
      accent: "#E1BE75",
      accentSoft: "rgba(225, 190, 117, 0.14)",
      text: "#FBF5E8",
      muted: "#C4B49A",
      border: "rgba(225, 190, 117, 0.36)",
      buttonBg: "#E1BE75",
      buttonText: "#14110E",
      isDark: true,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "ic",
      "2027-12-27",
      "The Premier Centre Sen Sok",
      "Royal Morning Procession",
      "Imperial Champagne Gala Dinner"
    ),
  },

  "golden-palace": {
    slug: "golden-palace",
    name: "Golden Palace",
    khmerName: "វិមានមាស",
    category: "Royal Gold",
    tagline:
      "Luminous warm-gold archways, regal double borders, and dignified Khmer-English ceremony program layout.",
    coverStyle: "arch",
    tier: "Premium",
    defaultCoupleId: "kosal-dalis",
    coverImage: "/images/templates/golden-palace.jpg",
    venueName: "Garden City Hotel, Phnom Penh",
    venueAddress: "Prek Pnov, Phnom Penh, Cambodia",
    mapEmbedUrl: buildGoogleMapsEmbedUrl("Garden City Hotel Phnom Penh"),
    mapDirectUrl: buildGoogleMapsDirectUrl("Garden City Hotel Phnom Penh"),
    musicTrack: "Palace Morning Suite (Demo Melody)",
    gallery: DEMO_GALLERY_PHOTOS,
    theme: {
      pageBg: "#F6EFE1",
      surfaceBg: "#EDE3CE",
      cardBg: "#FFFDF8",
      accent: "#967029",
      accentSoft: "rgba(168, 129, 53, 0.14)",
      text: "#241D14",
      muted: "#6B5D47",
      border: "rgba(168, 129, 53, 0.34)",
      buttonBg: "#241D14",
      buttonText: "#F6EFE1",
      isDark: false,
    },
    story: DEFAULT_STORY,
    schedule: makeSchedule(
      "gp",
      "2028-01-16",
      "Garden City Hotel",
      "Golden Archway Morning Rituals",
      "Grand Palace Banquet"
    ),
  },
};

export const PREVIEW_SLUGS: PreviewSlug[] = [
  "angkor-heritage",
  "romduol-silk",
  "atelier-ivory",
  "monochrome-vows",
  "jardin-de-rose",
  "blossom-peony",
  "imperial-champagne",
  "golden-palace",
];

export function isValidPreviewSlug(slug: string): slug is PreviewSlug {
  return slug in PREVIEW_TEMPLATES;
}

export function resolvePreviewSlug(slugOrCategory: string): PreviewSlug {
  if (isValidPreviewSlug(slugOrCategory)) return slugOrCategory;
  if (slugOrCategory in LEGACY_PREVIEW_REDIRECTS) {
    return LEGACY_PREVIEW_REDIRECTS[slugOrCategory];
  }
  switch (slugOrCategory) {
    case "Traditional Khmer":
      return "angkor-heritage";
    case "Modern Minimalist":
      return "atelier-ivory";
    case "Floral Luxury":
      return "jardin-de-rose";
    case "Royal Gold":
      return "imperial-champagne";
    default:
      return "angkor-heritage";
  }
}
