import {
  buildGoogleMapsDirectUrl,
  buildGoogleMapsEmbedUrl,
} from "../date/format.ts";

export interface ParsedGoogleMapsLink {
  ok: boolean;
  directUrl: string | null;
  embedUrl: string | null;
  coords: { lat: number; lng: number } | null;
  query: string | null;
  label: string | null;
  isShortLink: boolean;
  error: string | null;
}

const SHORT_LINK_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);
const GOOGLE_MAPS_HOST_PATTERN =
  /(^|\.)google\.[a-z.]+$|^maps\.google\.[a-z.]+$|^maps\.app\.goo\.gl$|^goo\.gl$/i;

export function isAllowedGoogleMapsHost(hostname: string): boolean {
  return GOOGLE_MAPS_HOST_PATTERN.test(hostname.toLowerCase());
}

export function isShortGoogleMapsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    if (host === "maps.app.goo.gl") return true;
    if (host === "goo.gl" && parsed.pathname.startsWith("/maps")) return true;
    return false;
  } catch {
    return false;
  }
}

function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Extracts iframe src if the owner accidentally pasted an entire `<iframe ...>` embed snippet.
 */
function extractIframeSrc(raw: string): string {
  const match = raw.match(/src=["']([^"']+)["']/i);
  return match?.[1]?.trim() ?? raw.trim();
}

/**
 * Synchronously parses Google Maps URLs, coordinates, or place queries into
 * canonical `map_direct_url` + `map_embed_url`.
 *
 * Short links (`maps.app.goo.gl`, `goo.gl/maps/...`) return `isShortLink: true`
 * so the UI can call the server-side SSRF-safe resolver action.
 */
export function parseGoogleMapsInput(rawInput: string): ParsedGoogleMapsLink {
  const cleaned = extractIframeSrc(rawInput);
  if (!cleaned) {
    return {
      ok: false,
      directUrl: null,
      embedUrl: null,
      coords: null,
      query: null,
      label: null,
      isShortLink: false,
      error: "Paste a Google Maps link or coordinates (lat, lng).",
    };
  }

  // Case 1: plain "lat, lng" coordinates
  const coordOnlyMatch = cleaned.match(
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/
  );
  if (coordOnlyMatch) {
    const lat = Number(coordOnlyMatch[1]);
    const lng = Number(coordOnlyMatch[2]);
    if (isValidLatLng(lat, lng)) {
      const q = `${lat},${lng}`;
      return {
        ok: true,
        directUrl: buildGoogleMapsDirectUrl(q),
        embedUrl: buildGoogleMapsEmbedUrl(q),
        coords: { lat, lng },
        query: q,
        label: `Coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        isShortLink: false,
        error: null,
      };
    }
  }

  // Case 2: URL input
  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      ok: false,
      directUrl: null,
      embedUrl: null,
      coords: null,
      query: null,
      label: null,
      isShortLink: false,
      error:
        "Invalid URL. Paste a Google Maps link (maps.app.goo.gl or google.com/maps) or lat, lng.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      directUrl: null,
      embedUrl: null,
      coords: null,
      query: null,
      label: null,
      isShortLink: false,
      error: "Only http/https Google Maps links are allowed.",
    };
  }

  if (!isAllowedGoogleMapsHost(parsed.hostname)) {
    return {
      ok: false,
      directUrl: null,
      embedUrl: null,
      coords: null,
      query: null,
      label: null,
      isShortLink: false,
      error:
        "Link must be from Google Maps (maps.app.goo.gl, goo.gl/maps, or google.com/maps).",
    };
  }

  if (SHORT_LINK_HOSTS.has(parsed.hostname.toLowerCase())) {
    if (!isShortGoogleMapsUrl(cleaned)) {
      return {
        ok: false,
        directUrl: null,
        embedUrl: null,
        coords: null,
        label: null,
        query: null,
        isShortLink: false,
        error: "Short link must be a Google Maps link (maps.app.goo.gl or goo.gl/maps).",
      };
    }
    return {
      ok: false,
      directUrl: cleaned,
      embedUrl: null,
      coords: null,
      query: null,
      label: "Short Google Maps link (resolving...)",
      isShortLink: true,
      error: null,
    };
  }

  // Already an embed URL with output=embed
  const qParam =
    parsed.searchParams.get("q") ||
    parsed.searchParams.get("query") ||
    parsed.searchParams.get("ll");

  // Exact pin coords from Google Maps data segment: !3dLAT!4dLNG (most accurate pin!)
  const exactPinMatches = [
    ...cleaned.matchAll(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/g),
  ];
  const lastPin = exactPinMatches[exactPinMatches.length - 1];

  // Viewport coords from /@LAT,LNG,ZOOMz
  const atCoordMatch = cleaned.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);

  // Place name from /maps/place/NAME/
  const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/i);
  const placeName = placeMatch?.[1]
    ? decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim()
    : null;

  let coords: { lat: number; lng: number } | null = null;
  let query: string | null = null;
  let label: string | null = placeName;

  if (lastPin) {
    const lat = Number(lastPin[1]);
    const lng = Number(lastPin[2]);
    if (isValidLatLng(lat, lng)) {
      coords = { lat, lng };
      query = `${lat},${lng}`;
      label = label || `Pinned location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    }
  } else if (atCoordMatch) {
    const lat = Number(atCoordMatch[1]);
    const lng = Number(atCoordMatch[2]);
    if (isValidLatLng(lat, lng)) {
      coords = { lat, lng };
      query = `${lat},${lng}`;
      label = label || `Map location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    }
  }

  if (!query && qParam) {
    const cleanQ = qParam.trim();
    const qCoords = cleanQ.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
    if (qCoords) {
      const lat = Number(qCoords[1]);
      const lng = Number(qCoords[2]);
      if (isValidLatLng(lat, lng)) {
        coords = { lat, lng };
      }
    }
    query = cleanQ;
    label = label || cleanQ;
  }

  if (!query && placeName) {
    query = placeName;
  }

  if (!query) {
    return {
      ok: false,
      directUrl: cleaned,
      embedUrl: null,
      coords: null,
      query: null,
      label: null,
      isShortLink: false,
      error:
        "Could not extract a place or coordinates from that Google Maps link. Try opening the pin in Google Maps and copying Share → Copy Link.",
    };
  }

  return {
    ok: true,
    directUrl: buildGoogleMapsDirectUrl(query),
    embedUrl: buildGoogleMapsEmbedUrl(query),
    coords,
    query,
    label: label || query,
    isShortLink: false,
    error: null,
  };
}
