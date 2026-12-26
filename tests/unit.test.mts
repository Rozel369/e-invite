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
