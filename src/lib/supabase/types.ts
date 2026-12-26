import {
  PRICING_TIERS,
  WEDDING_TEMPLATES,
  type TemplateCategory,
  type WeddingTemplate,
} from "@/data/landing-data";
import { BRAND } from "@/lib/brand";
import { formatShortDateEn } from "@/lib/date/format";
import { getCanonicalTemplateKhName } from "@/lib/i18n/translations";
import type {
  DemoGalleryPhoto,
  ScheduleEvent,
  StoryMilestone,
} from "@/data/preview-templates";

export type TemplateCategoryValue = Exclude<TemplateCategory, "All">;

export interface TemplateDemoConfig {
  khmerName?: string;
  tier?: "Basic" | "Premium" | "VIP Custom";
  coupleEn?: string;
  coupleKh?: string;
  isoDate?: string;
  date?: string;
  venue?: string;
  description?: string;
  descriptionKh?: string;
  palette?: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    border: string;
  };
}

export interface TemplateRow {
  id: string;
  title: string;
  slug: string;
  category: TemplateCategoryValue;
  thumbnail_url: string | null;
  demo_config_json: TemplateDemoConfig;
  is_featured: boolean;
  sort_order?: number;
  created_at: string;
}

export interface PricingFeatureItem {
  label: string;
  included: boolean;
}

export interface PricingPackageRow {
  id: string;
  name_kh: string;
  name_en: string;
  price: number;
  currency: string;
  features_array: PricingFeatureItem[];
  is_popular: boolean;
  sort_order: number;
}

export interface SiteSettingsRow {
  id: number;
  hero_title: string;
  hero_subtitle: string;
  telegram_username: string;
  contact_phone: string;
  khqr_image_url: string | null;
}

export type OrderStatus =
  | "pending"
  | "contacted"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface OrderStatusNote {
  id: string;
  text: string;
  status?: OrderStatus;
  author?: string;
  created_at: string;
}

export interface OrderRsvpRow {
  id: string;
  customer_name: string;
  phone: string;
  selected_template: string;
  selected_package: string;
  wedding_date: string;
  special_notes?: string | null;
  status: OrderStatus;
  invitation_id?: string | null;
  status_notes_json?: OrderStatusNote[] | null;
  created_at?: string;
}

export interface InvitationGuestRow {
  id: string;
  invitation_id: string;
  guest_name: string;
  created_at: string;
}

export interface InvitationRow {
  id: string;
  slug: string;
  template_slug: string;
  package_tier: "Basic" | "Premium" | "VIP Custom";
  groom_en: string;
  bride_en: string;
  groom_kh: string;
  bride_kh: string;
  parents_groom: string | null;
  parents_bride: string | null;
  event_date: string; // YYYY-MM-DD
  khmer_lunar_date?: string | null;
  dress_code_kh?: string | null;
  dress_code_en?: string | null;
  parking_info_kh?: string | null;
  parking_info_en?: string | null;
  rsvp_deadline?: string | null;
  livestream_url?: string | null;
  thank_you_kh?: string | null;
  thank_you_en?: string | null;
  venue_name: string;
  venue_address: string;
  map_embed_url: string | null;
  map_direct_url: string | null;
  story_json: StoryMilestone[];
  schedule_json: ScheduleEvent[];
  gallery_urls: (string | DemoGalleryPhoto)[];
  music_url: string | null;
  music_title: string | null;
  khqr_usd_url: string | null;
  khqr_khr_url: string | null;
  bank_account_usd: string | null;
  bank_account_khr: string | null;
  is_published: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface RsvpRow {
  id: string;
  invitation_id: string;
  guest_name: string;
  status: "attending" | "declined";
  guest_count: number;
  wish_message: string | null;
  invited_guest_label: string | null;
  created_at: string;
}

export interface SiteContentData {
  templates: TemplateRow[];
  pricingPackages: PricingPackageRow[];
  siteSettings: SiteSettingsRow;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsRow = {
  id: 1,
  hero_title: "Timeless Digital Wedding Invitations, Crafted by Anhcheunh",
  hero_subtitle:
    "Anhcheunh (អញ្ជើញ) crafts luxury bilingual Khmer & English digital wedding invitations featuring live RSVP tracking, Google Maps navigation, and — on Premium & VIP plans — romantic music, personalized guest links, and KHQR Angpao integration.",
  // TODO(owner): Update telegram_username once @anhcheunh is secured.
  telegram_username: BRAND.socials.telegramHandle,
  // TODO(owner): Set your real contact phone number in Admin -> Site Settings (or leave blank to hide tel: link).
  contact_phone: "",
  khqr_image_url: null,
};

export const DEFAULT_TEMPLATE_ROWS: TemplateRow[] = WEDDING_TEMPLATES.map(
  (tpl, idx) => ({
    id: tpl.id,
    title: tpl.name,
    slug: tpl.slug ?? tpl.id,
    category: tpl.category,
    thumbnail_url: tpl.coverImage ?? `/images/templates/${tpl.slug ?? tpl.id}.jpg`,
    demo_config_json: {
      khmerName: tpl.khmerName,
      tier: tpl.tier,
      coupleEn: tpl.coupleEn,
      coupleKh: tpl.coupleKh,
      isoDate: tpl.isoDate,
      date: tpl.date,
      venue: tpl.venue,
      description: tpl.description,
      descriptionKh: tpl.descriptionKh,
      palette: tpl.palette,
    },
    is_featured: Boolean(tpl.popular),
    sort_order: tpl.sortOrder ?? idx + 1,
    created_at: new Date(Date.UTC(2026, 0, idx + 1)).toISOString(),
  })
);

export const DEFAULT_PRICING_PACKAGES: PricingPackageRow[] = PRICING_TIERS.map(
  (tier, idx) => ({
    id: tier.id,
    name_kh: tier.khmerName,
    name_en: tier.name,
    price: Number(tier.price.replace(/[^0-9.]/g, "")) || 0,
    currency: "USD",
    features_array: tier.features,
    is_popular: Boolean(tier.featured),
    sort_order: idx + 1,
  })
);

export const DEFAULT_PALETTES_BY_CATEGORY: Record<
  TemplateCategoryValue,
  WeddingTemplate["palette"]
> = {
  "Traditional Khmer": {
    bg: "#231B15",
    surface: "#2E231B",
    accent: "#D9B36C",
    text: "#F9F3E7",
    border: "#A68243",
  },
  "Modern Minimalist": {
    bg: "#FAF8F5",
    surface: "#FFFFFF",
    accent: "#8C7355",
    text: "#1C1B1A",
    border: "#E3DCD2",
  },
  "Floral Luxury": {
    bg: "#FDF5F2",
    surface: "#FFFFFF",
    accent: "#B9836E",
    text: "#342724",
    border: "#E8CEC3",
  },
  "Royal Gold": {
    bg: "#171411",
    surface: "#231E18",
    accent: "#E1BE75",
    text: "#FBF5E8",
    border: "#B89246",
  },
};

const KNOWN_TEMPLATE_COVERS = new Set(
  WEDDING_TEMPLATES.map((t) => t.slug ?? t.id)
);

export function getTemplateCoverUrl(row: Pick<TemplateRow, "slug" | "thumbnail_url">): string | null {
  if (row.thumbnail_url && row.thumbnail_url.trim()) {
    return row.thumbnail_url.trim();
  }
  if (KNOWN_TEMPLATE_COVERS.has(row.slug)) {
    return `/images/templates/${row.slug}.jpg`;
  }
  return null;
}

/**
 * Deterministic ordering identical across landing grid, admin list, and order drawer.
 */
export function sortTemplatesDeterministically(rows: TemplateRow[]): TemplateRow[] {
  return [...rows].sort((a, b) => {
    const orderA = typeof a.sort_order === "number" && a.sort_order > 0 ? a.sort_order : 999;
    const orderB = typeof b.sort_order === "number" && b.sort_order > 0 ? b.sort_order : 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.slug.localeCompare(b.slug);
  });
}

export function templateRowToWeddingTemplate(
  row: TemplateRow
): WeddingTemplate & { thumbnailUrl?: string | null; slug: string } {
  const cfg = row.demo_config_json ?? {};
  const fallbackPalette =
    DEFAULT_PALETTES_BY_CATEGORY[row.category] ??
    DEFAULT_PALETTES_BY_CATEGORY["Traditional Khmer"];
  const isoDate = cfg.isoDate || "2027-02-14";
  const computedDate = cfg.isoDate
    ? formatShortDateEn(cfg.isoDate)
    : cfg.date || "14 February 2027";
  const coverUrl = getTemplateCoverUrl(row);

  return {
    id: row.id,
    slug: row.slug,
    sortOrder: row.sort_order,
    name: row.title,
    khmerName: getCanonicalTemplateKhName(row.slug, cfg.khmerName),
    category: row.category,
    tier: cfg.tier || "Premium",
    coupleEn: cfg.coupleEn || "Sovann & Bopha",
    coupleKh: cfg.coupleKh || "សុវណ្ណ & បុប្ផា",
    isoDate,
    date: computedDate,
    venue: cfg.venue || "Phnom Penh, Cambodia",
    description:
      cfg.description ||
      "Bilingual Khmer & English digital wedding invitation crafted for modern celebrations.",
    descriptionKh: cfg.descriptionKh,
    coverImage: coverUrl ?? undefined,
    palette: cfg.palette || fallbackPalette,
    popular: row.is_featured,
    thumbnailUrl: coverUrl,
  };
}

export function formatPackagePrice(price: number, currency: string): string {
  const numeric = Number(price);
  const code = (currency || "USD").toUpperCase();
  if (code === "USD") {
    return Number.isInteger(numeric)
      ? `$${numeric.toLocaleString("en-US")}`
      : `$${numeric.toFixed(2)}`;
  }
  if (code === "KHR") return `${numeric.toLocaleString("en-US")} ៛`;
  return `${numeric.toLocaleString("en-US")} ${code}`;
}

export function normalizeFeaturesArray(raw: unknown): PricingFeatureItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") {
        return { label: item, included: true };
      }
      if (item && typeof item === "object" && "label" in item) {
        const obj = item as { label?: unknown; included?: unknown };
        return {
          label: String(obj.label ?? ""),
          included: obj.included !== false,
        };
      }
      return null;
    })
    .filter((item): item is PricingFeatureItem => Boolean(item && item.label));
}
