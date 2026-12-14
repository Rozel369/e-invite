import {
  PRICING_TIERS,
  WEDDING_TEMPLATES,
  type TemplateCategory,
  type WeddingTemplate,
} from "@/data/landing-data";

export type TemplateCategoryValue = Exclude<TemplateCategory, "All">;

export interface TemplateDemoConfig {
  khmerName?: string;
  tier?: "Basic" | "Premium" | "VIP Custom";
  coupleEn?: string;
  coupleKh?: string;
  date?: string;
  venue?: string;
  description?: string;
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

export interface OrderRsvpRow {
  id: string;
  customer_name: string;
  phone: string;
  selected_template: string;
  selected_package: string;
  wedding_date: string;
  special_notes?: string | null;
  status: OrderStatus;
  created_at?: string;
}

export interface SiteContentData {
  templates: TemplateRow[];
  pricingPackages: PricingPackageRow[];
  siteSettings: SiteSettingsRow;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsRow = {
  id: 1,
  hero_title: "Timeless Digital Wedding Invitations, Crafted for Forever",
  hero_subtitle:
    "Elevate your celebration with bilingual Khmer & English e-invitations featuring live RSVP tracking, Google Maps navigation, romantic music, and seamless KHQR Angpao blessing integration.",
  telegram_username: "roselpo",
  contact_phone: "+855 12 888 999",
  khqr_image_url: null,
};

export const DEFAULT_TEMPLATE_ROWS: TemplateRow[] = WEDDING_TEMPLATES.map(
  (tpl, idx) => ({
    id: tpl.id,
    title: tpl.name,
    slug: tpl.id,
    category: tpl.category,
    thumbnail_url: null,
    demo_config_json: {
      khmerName: tpl.khmerName,
      tier: tpl.tier,
      coupleEn: tpl.coupleEn,
      coupleKh: tpl.coupleKh,
      date: tpl.date,
      venue: tpl.venue,
      description: tpl.description,
      palette: tpl.palette,
    },
    is_featured: Boolean(tpl.popular),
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

export function templateRowToWeddingTemplate(
  row: TemplateRow
): WeddingTemplate & { thumbnailUrl?: string | null; slug: string } {
  const cfg = row.demo_config_json ?? {};
  const fallbackPalette =
    DEFAULT_PALETTES_BY_CATEGORY[row.category] ??
    DEFAULT_PALETTES_BY_CATEGORY["Traditional Khmer"];

  return {
    id: row.id,
    slug: row.slug,
    name: row.title,
    khmerName: cfg.khmerName || "គំរូធៀបការប្រណីត",
    category: row.category,
    tier: cfg.tier || "Premium",
    coupleEn: cfg.coupleEn || "Sovann & Bopha",
    coupleKh: cfg.coupleKh || "សុវណ្ណ & បុប្ផា",
    date: cfg.date || "14 February 2027",
    venue: cfg.venue || "Phnom Penh, Cambodia",
    description:
      cfg.description ||
      "Bilingual Khmer & English digital wedding invitation crafted for modern celebrations.",
    palette: cfg.palette || fallbackPalette,
    popular: row.is_featured,
    thumbnailUrl: row.thumbnail_url,
  };
}

export function formatPackagePrice(price: number, currency: string): string {
  const code = (currency || "USD").toUpperCase();
  if (code === "USD") return `$${Number(price).toLocaleString("en-US")}`;
  if (code === "KHR") return `${Number(price).toLocaleString("en-US")} ៛`;
  return `${Number(price).toLocaleString("en-US")} ${code}`;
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
