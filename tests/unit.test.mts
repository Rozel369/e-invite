import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isValidCambodianPhone,
  isValidFutureWeddingDate,
  MAX_GUEST_NAME_PARAM_LENGTH,
  sanitizeGuestNameParam,
  sanitizeRedirectPath,
} from "../src/lib/security/validation.ts";
import { getSafeContactPhone } from "../src/lib/brand.ts";
import { computeDepositAmounts } from "../src/lib/pricing/deposit.ts";
import {
  getTierPolicy,
  isTemplateAllowedForPackage,
  normalizeTierName,
} from "../src/lib/pricing/tiers.ts";
import {
  formatWeddingDateEn,
  formatWeddingDateKh,
} from "../src/lib/date/format.ts";
import { isAdminEmail, isAdminUser } from "../src/lib/supabase/config.ts";
import {
  computeExpiresAt,
  getExpiryStatus,
  getGalleryLimit,
  isSafeHttpOrRelativeUrl,
  validateInvitationTierLimits,
} from "../src/lib/invitations/limits.ts";
import { parseGoogleMapsInput } from "../src/lib/invitations/maps.ts";
import { buildPrefillFromOrder } from "../src/lib/invitations/order-parser.ts";
import {
  buildPersonalizedInviteUrl,
  buildTelegramGuestShareText,
  parseGuestListText,
} from "../src/lib/invitations/guests.ts";
import {
  extractStoragePathFromPublicUrl,
  validateMediaUpload,
} from "../src/lib/invitations/media-validation.ts";

describe("Security & Admin Allowlist", () => {
  it("fails closed when ADMIN_EMAILS is unset or empty", () => {
    const prev = process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_EMAILS;
    assert.equal(isAdminEmail("anyone@example.com"), false);
    process.env.ADMIN_EMAILS = "   ";
    assert.equal(isAdminEmail("anyone@example.com"), false);
    process.env.ADMIN_EMAILS = "admin@example.com, boss@example.com";
    assert.equal(isAdminEmail("ADMIN@example.com"), true);
    assert.equal(isAdminEmail("guest@example.com"), false);
    if (prev === undefined) delete process.env.ADMIN_EMAILS;
    else process.env.ADMIN_EMAILS = prev;
  });

  it("grants admin access via app_metadata.role === 'admin'", () => {
    const prev = process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_EMAILS;
    assert.equal(
      isAdminUser({ email: "owner@example.com", app_metadata: { role: "admin" } }),
      true
    );
    assert.equal(
      isAdminUser({ email: "user@example.com", app_metadata: { role: "user" } }),
      false
    );
    if (prev === undefined) delete process.env.ADMIN_EMAILS;
    else process.env.ADMIN_EMAILS = prev;
  });

  it("sanitizes redirect paths against open redirects", () => {
    assert.equal(sanitizeRedirectPath("/admin"), "/admin");
    assert.equal(sanitizeRedirectPath("https://evil.com"), "/admin");
    assert.equal(sanitizeRedirectPath("//evil.com"), "/admin");
    assert.equal(sanitizeRedirectPath(null), "/admin");
  });
});

describe("Order Validation", () => {
  it("validates Cambodian phone numbers", () => {
    assert.equal(isValidCambodianPhone("012 345 678"), true);
    assert.equal(isValidCambodianPhone("+855 96 123 4567"), true);
    assert.equal(isValidCambodianPhone("85512345678"), true);
    assert.equal(isValidCambodianPhone("12345"), false);
    assert.equal(isValidCambodianPhone("abc"), false);
  });

  it("validates future wedding dates strictly", () => {
    assert.equal(isValidFutureWeddingDate("2099-05-08"), true);
    assert.equal(isValidFutureWeddingDate("2020-01-01"), false);
    assert.equal(isValidFutureWeddingDate("2099-02-31"), false);
    assert.equal(isValidFutureWeddingDate("08/05/2099"), false);
  });
});

describe("Deposit Calculation", () => {
  it("computes 50% USD deposit and KHR equivalent", () => {
    const basic = computeDepositAmounts(29, "USD");
    assert.equal(basic.fullLabel, "$29");
    assert.equal(basic.depositUsd, "$14.50");

    const premium = computeDepositAmounts(59, "USD");
    assert.equal(premium.depositUsd, "$29.50");

    const even = computeDepositAmounts(60, "USD");
    assert.equal(even.depositUsd, "$30");
  });

  it("computes 50% KHR deposit cleanly", () => {
    const khr = computeDepositAmounts(200000, "KHR");
    assert.equal(khr.fullLabel, "200,000 ៛");
    assert.equal(khr.depositKhr, "100,000 ៛");
  });
});

describe("Tier Enforcement Rules", () => {
  it("enforces package/template compatibility", () => {
    assert.equal(isTemplateAllowedForPackage("Basic", "Basic"), true);
    assert.equal(isTemplateAllowedForPackage("Premium", "Basic"), false);
    assert.equal(isTemplateAllowedForPackage("VIP Custom", "Basic"), false);
    assert.equal(isTemplateAllowedForPackage("Basic", "Premium"), true);
    assert.equal(isTemplateAllowedForPackage("Premium", "Premium"), true);
    assert.equal(isTemplateAllowedForPackage("VIP Custom", "Premium"), false);
    assert.equal(isTemplateAllowedForPackage("VIP Custom", "VIP Custom"), true);
  });

  it("exposes accurate hosting durations per tier", () => {
    assert.equal(normalizeTierName("VIP Custom"), "VIP Custom");
    assert.equal(getTierPolicy("Basic").hostingMonths, 6);
    assert.equal(getTierPolicy("Premium").hostingMonths, 12);
    assert.equal(getTierPolicy("VIP Custom").hostingMonths, 12);
    assert.equal(getTierPolicy("Basic").includesKhqr, false);
    assert.equal(getTierPolicy("Premium").includesKhqr, true);
  });
});

describe("Wedding Date Weekday Calculation", () => {
  it("computes 08 May 2027 as Saturday (not Sunday) in EN and KH", () => {
    assert.equal(formatWeddingDateEn("2027-05-08"), "Saturday, 08 May 2027");
    assert.equal(
      formatWeddingDateKh("2027-05-08"),
      "ថ្ងៃសៅរ៍ ទី០៨ ខែឧសភា ឆ្នាំ២០២៧"
    );
  });

  it("computes 14 February 2027 as Sunday", () => {
    assert.equal(formatWeddingDateEn("2027-02-14"), "Sunday, 14 February 2027");
  });
});

describe("Guest Name ?to= Sanitization & Safe Contact Phone", () => {
  it("sanitizes, trims, strips control chars, and caps ?to= length", () => {
    assert.equal(sanitizeGuestNameParam("  Test\n  Guest\t"), "Test Guest");
    assert.equal(sanitizeGuestNameParam("   "), null);
    assert.equal(sanitizeGuestNameParam(null), null);
    const xss = "<script>alert(1)</script>";
    assert.equal(sanitizeGuestNameParam(xss), xss);
    const longName = "A".repeat(150);
    assert.equal(
      sanitizeGuestNameParam(longName)?.length,
      MAX_GUEST_NAME_PARAM_LENGTH
    );
  });

  it("hides empty or sample placeholder phone numbers ending in 888999", () => {
    assert.equal(getSafeContactPhone(""), null);
    assert.equal(getSafeContactPhone("+855 12 888 999"), null);
    assert.equal(getSafeContactPhone("+855 12 345 678"), "+855 12 345 678");
  });
});

describe("Invitation Tier Limits & Expiry", () => {
  it("enforces gallery limits per package tier", () => {
    assert.equal(getGalleryLimit("Basic"), 8);
    assert.equal(getGalleryLimit("Premium"), 25);
    assert.equal(getGalleryLimit("VIP Custom"), null);
  });

  it("rejects music, KHQR, bank names, and 9th photo on Basic", () => {
    const res = validateInvitationTierLimits({
      package_tier: "Basic",
      gallery_count: 9,
      music_url: "https://example.com/song.mp3",
      music_title: "Song",
      khqr_usd_url: "https://example.com/usd.png",
      khqr_khr_url: "https://example.com/khr.png",
      bank_account_usd: "ABA 123",
      bank_account_khr: "ABA 456",
    });
    assert.equal(res.ok, false);
    assert.ok(res.errors.length >= 4);
  });

  it("allows 25 photos + music + KHQR on Premium, rejects 26th photo", () => {
    assert.equal(
      validateInvitationTierLimits({
        package_tier: "Premium",
        gallery_count: 25,
        music_url: "https://example.com/song.mp3",
        khqr_usd_url: "https://example.com/usd.png",
      }).ok,
      true
    );
    assert.equal(
      validateInvitationTierLimits({
        package_tier: "Premium",
        gallery_count: 26,
      }).ok,
      false
    );
  });

  it("allows unlimited photos on VIP Custom", () => {
    assert.equal(
      validateInvitationTierLimits({
        package_tier: "VIP Custom",
        gallery_count: 100,
      }).ok,
      true
    );
  });

  it("computes auto-expiry +6m (Basic) and +12m (Premium/VIP) and warns <=30 days", () => {
    assert.equal(computeExpiresAt("2027-02-14", "Basic").slice(0, 10), "2027-08-14");
    assert.equal(computeExpiresAt("2027-02-14", "Premium").slice(0, 10), "2028-02-14");
    assert.equal(computeExpiresAt("2027-02-14", "VIP Custom").slice(0, 10), "2028-02-14");

    const now = Date.UTC(2027, 0, 1);
    assert.equal(getExpiryStatus("2027-01-20T00:00:00Z", now).state, "expiring_soon");
    assert.equal(getExpiryStatus("2026-12-01T00:00:00Z", now).state, "expired");
    assert.equal(getExpiryStatus("2027-06-01T00:00:00Z", now).state, "active");
  });

  it("blocks dangerous URL protocols", () => {
    assert.equal(isSafeHttpOrRelativeUrl("https://example.com/a"), true);
    assert.equal(isSafeHttpOrRelativeUrl("/images/demo.jpg"), true);
    assert.equal(isSafeHttpOrRelativeUrl("javascript:alert(1)"), false);
    assert.equal(isSafeHttpOrRelativeUrl("data:text/html,<script>"), false);
  });
});

describe("Google Maps Link Parser", () => {
  it("parses exact !3d..!4d.. pin coordinates over viewport @lat,lng", () => {
    const url =
      "https://www.google.com/maps/place/Test+Venue/@11.55,104.91,15z/data=!3m1!4b1!4m6!3d11.562108!4d104.916009";
    const parsed = parseGoogleMapsInput(url);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.coords?.lat, 11.562108);
    assert.equal(parsed.coords?.lng, 104.916009);
    assert.ok(parsed.embedUrl?.includes("output=embed"));
    assert.ok(parsed.directUrl?.includes("google.com/maps/search"));
  });

  it("flags maps.app.goo.gl short links for server resolution", () => {
    const parsed = parseGoogleMapsInput("https://maps.app.goo.gl/AbCdEf123");
    assert.equal(parsed.isShortLink, true);
    assert.equal(parsed.ok, false);
  });

  it("parses plain lat, lng coordinates", () => {
    const parsed = parseGoogleMapsInput("11.5564, 104.9282");
    assert.equal(parsed.ok, true);
    assert.equal(parsed.coords?.lat, 11.5564);
  });

  it("rejects non-Google hosts", () => {
    assert.equal(parseGoogleMapsInput("https://evil.example/maps").ok, false);
  });
});

describe("Order Prefill Parser & Guest List Tools", () => {
  it("parses order into prefilled invitation fields with venue extraction", () => {
    const prefill = buildPrefillFromOrder({
      id: "12345678-aaaa-bbbb-cccc-000000000000",
      customer_name: "Arun & Lina",
      selected_template: "Angkor Heritage",
      selected_package: "VIP Custom",
      wedding_date: "2027-04-10",
      special_notes: "Venue: Grand Hall PP | Ceremony: 7am\nExtra request",
    });
    assert.equal(prefill.groomEn, "Arun");
    assert.equal(prefill.brideEn, "Lina");
    assert.equal(prefill.slugSuggestion, "arun-lina");
    assert.equal(prefill.templateSlug, "angkor-heritage");
    assert.equal(prefill.packageTier, "VIP Custom");
    assert.equal(prefill.venueName, "Grand Hall PP");
  });

  it("parses pasted/CSV guest list, skips headers, dedupes, and generates ?to= links", () => {
    const raw = `Guest Name,Table\n"Guest One",1\nGuest Two\nGuest One\nលោក សាកល្បង\nGuest Four\nGuest Five`;
    const names = parseGuestListText(raw);
    assert.equal(names.length, 5);
    assert.equal(names[0], "Guest One");
    const url = buildPersonalizedInviteUrl(
      "https://e-invite-orcin.vercel.app",
      "demo-invite",
      "Guest One"
    );
    assert.equal(
      url,
      "https://e-invite-orcin.vercel.app/i/demo-invite?to=Guest%20One"
    );
    const tg = buildTelegramGuestShareText({
      guestName: "Guest One",
      coupleEn: "Arun & Lina",
      eventDate: "2027-04-10",
      inviteUrl: url,
    });
    assert.ok(tg.includes("Guest One"));
    assert.ok(tg.includes(url));
  });
});

describe("Media Upload Server Validation", () => {
  it("accepts genuine JPEG/PNG/WebP and rejects SVG/spoofed/oversize files", () => {
    const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const svgHeader = new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>");

    assert.equal(
      validateMediaUpload({
        kind: "gallery",
        mimeType: "image/jpeg",
        fileName: "photo.jpg",
        size: 1024,
        headerBytes: jpegHeader,
      }).ok,
      true
    );
    assert.equal(
      validateMediaUpload({
        kind: "khqr_usd",
        mimeType: "image/png",
        fileName: "qr.png",
        size: 2048,
        headerBytes: pngHeader,
      }).ok,
      true
    );
    assert.equal(
      validateMediaUpload({
        kind: "gallery",
        mimeType: "image/svg+xml",
        fileName: "bad.svg",
        size: 512,
        headerBytes: svgHeader,
      }).ok,
      false
    );
    // Spoofed MIME: declares image/png but bytes are HTML/SVG
    assert.equal(
      validateMediaUpload({
        kind: "gallery",
        mimeType: "image/png",
        fileName: "fake.png",
        size: 512,
        headerBytes: svgHeader,
      }).ok,
      false
    );
    // Oversize image (>5 MB)
    assert.equal(
      validateMediaUpload({
        kind: "gallery",
        mimeType: "image/jpeg",
        fileName: "huge.jpg",
        size: 6 * 1024 * 1024,
        headerBytes: jpegHeader,
      }).ok,
      false
    );
  });

  it("accepts genuine MP3/M4A and rejects spoofed audio or oversize", () => {
    const mp3Header = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0, 0, 0, 0, 0, 0, 0, 0]);
    const m4aHeader = new Uint8Array([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x4d, 0x34, 0x41, 0x20]);
    const exeHeader = new Uint8Array([0x4d, 0x5a, 0x90, 0, 0, 0, 0, 0, 0, 0, 0, 0]);

    assert.equal(
      validateMediaUpload({
        kind: "music",
        mimeType: "audio/mpeg",
        fileName: "song.mp3",
        size: 1024 * 1024,
        headerBytes: mp3Header,
      }).ok,
      true
    );
    assert.equal(
      validateMediaUpload({
        kind: "music",
        mimeType: "audio/mp4",
        fileName: "song.m4a",
        size: 1024 * 1024,
        headerBytes: m4aHeader,
      }).ok,
      true
    );
    assert.equal(
      validateMediaUpload({
        kind: "music",
        mimeType: "audio/mpeg",
        fileName: "bad.mp3",
        size: 1024,
        headerBytes: exeHeader,
      }).ok,
      false
    );
    assert.equal(
      validateMediaUpload({
        kind: "music",
        mimeType: "audio/mpeg",
        fileName: "big.mp3",
        size: 16 * 1024 * 1024,
        headerBytes: mp3Header,
      }).ok,
      false
    );
  });

  it("extracts safe storage paths and blocks traversal", () => {
    assert.equal(
      extractStoragePathFromPublicUrl(
        "https://abc.supabase.co/storage/v1/object/public/e-invite-media/invitations/gallery/123.jpg"
      ),
      "invitations/gallery/123.jpg"
    );
    assert.equal(
      extractStoragePathFromPublicUrl(
        "https://abc.supabase.co/storage/v1/object/public/e-invite-media/invitations/../secret.txt"
      ),
      null
    );
  });
});
