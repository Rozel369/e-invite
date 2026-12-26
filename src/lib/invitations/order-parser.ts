import { normalizeTierName, type TierName } from "../pricing/tiers.ts";
import { slugifyInvitationSlug } from "./limits.ts";

export interface ParsedOrderPrefill {
  orderId: string;
  groomEn: string;
  brideEn: string;
  groomKh: string;
  brideKh: string;
  slugSuggestion: string;
  templateSlug: string;
  packageTier: TierName;
  eventDate: string;
  venueName: string;
  venueAddress: string;
  notesSummary: string;
}

const KNOWN_TEMPLATE_MATCHERS: { slug: string; names: string[] }[] = [
  { slug: "angkor-heritage", names: ["angkor heritage", "មរតកអង្គរ", "royal-khmer"] },
  { slug: "romduol-silk", names: ["romduol silk", "សូត្ររំដួល"] },
  { slug: "atelier-ivory", names: ["atelier ivory", "អាតឺលីយ៉េ ភ្លុកដំរី", "វិចិត្រភ្លុកដំរី", "modern-minimal"] },
  { slug: "monochrome-vows", names: ["monochrome vows", "ពាក្យសន្យា ម៉ូណូក្រូម", "ពាក្យសន្យាខ្មៅស"] },
  { slug: "jardin-de-rose", names: ["jardin de rose", "សួនផ្កាកុលាប", "floral-romance"] },
  { slug: "blossom-peony", names: ["blossom peony", "ផ្កាព្យូនីរីក", "បុប្ផារីកស្រស់"] },
  { slug: "imperial-champagne", names: ["imperial champagne", "សាំប៉ាញរាជវង្ស"] },
  { slug: "golden-palace", names: ["golden palace", "វិមានមាស"] },
];

const KHMER_CHAR_REGEX = /[\u1780-\u17FF]/;

function matchTemplateSlug(rawTemplate: string): string {
  const clean = rawTemplate.trim().toLowerCase();
  if (!clean) return "angkor-heritage";
  for (const tpl of KNOWN_TEMPLATE_MATCHERS) {
    if (tpl.slug === clean || tpl.names.some((n) => n === clean)) {
      return tpl.slug;
    }
  }
  return "angkor-heritage";
}

function splitCoupleNames(customerName: string): [string, string] {
  const parts = customerName
    .split(/\s*(?:&|and|\+|\/)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(" & ")];
  }
  return [customerName.trim(), ""];
}

function parseVenueFromNotes(notes: string | null | undefined): string {
  if (!notes) return "";
  const match = notes.match(/Venue:\s*([^|\n]+)/i);
  return match?.[1]?.trim() ?? "";
}

/**
 * Converts an incoming `orders_rsvps` record into pre-filled live invitation editor defaults.
 */
export function buildPrefillFromOrder(order: {
  id: string;
  customer_name: string;
  selected_template: string;
  selected_package: string;
  wedding_date: string;
  special_notes?: string | null;
}): ParsedOrderPrefill {
  const [nameA, nameB] = splitCoupleNames(order.customer_name);
  const isKhmerA = KHMER_CHAR_REGEX.test(nameA);
  const isKhmerB = KHMER_CHAR_REGEX.test(nameB);

  const groomEn = isKhmerA ? "" : nameA;
  const brideEn = isKhmerB ? "" : nameB;
  const groomKh = isKhmerA ? nameA : "";
  const brideKh = isKhmerB ? nameB : "";

  const slugBase = slugifyInvitationSlug(
    groomEn || brideEn ? `${groomEn}-${brideEn}` : ""
  );
  const slugSuggestion =
    slugBase.length >= 2 ? slugBase : `wedding-${order.id.slice(0, 6).toLowerCase()}`;

  const venueName = parseVenueFromNotes(order.special_notes);
  const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(order.wedding_date.trim())
    ? order.wedding_date.trim()
    : "2027-02-14";

  return {
    orderId: order.id,
    groomEn,
    brideEn,
    groomKh,
    brideKh,
    slugSuggestion,
    templateSlug: matchTemplateSlug(order.selected_template),
    packageTier: normalizeTierName(order.selected_package),
    eventDate,
    venueName,
    venueAddress: "Phnom Penh, Cambodia",
    notesSummary: order.special_notes?.trim() ?? "",
  };
}
