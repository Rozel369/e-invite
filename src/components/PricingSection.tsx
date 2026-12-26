"use client";

import { Check, Minus, Send, Sparkles, Crown, Pencil, Plus, ShieldCheck } from "lucide-react";
import type { WeddingTemplate } from "@/data/landing-data";
import { BRAND } from "@/lib/brand";
import { BeforeYouOrderBlock } from "./BeforeYouOrderBlock";
import {
  translateFeatureLabel,
  translatePackageKh,
  type SiteLang,
} from "@/lib/i18n/translations";
import { computeDepositAmounts } from "@/lib/pricing/deposit";
import { getTierPolicy } from "@/lib/pricing/tiers";
import {
  formatPackagePrice,
  normalizeFeaturesArray,
  type PricingPackageRow,
  type SiteSettingsRow,
} from "@/lib/supabase/types";
import { Reveal } from "./Reveal";

interface PricingSectionProps {
  pricingPackages: PricingPackageRow[];
  siteSettings: SiteSettingsRow;
  selectedTemplate: WeddingTemplate | null;
  editMode?: boolean;
  onAddPackage?: () => void;
  onEditPackage?: (pkg: PricingPackageRow) => void;
  onOrderPackage?: (pkg: PricingPackageRow) => void;
  lang?: SiteLang;
}

export function PricingSection({
  pricingPackages,
  siteSettings,
  selectedTemplate,
  editMode = false,
  onAddPackage,
  onEditPackage,
  onOrderPackage,
  lang = "kh",
}: PricingSectionProps) {
  const isKh = lang === "kh";
  const telegramHandle = (siteSettings.telegram_username || "roselpo").replace(
    /^@/,
    ""
  );

  const buildTelegramUrl = (pkg: PricingPackageRow) => {
    const priceLabel = formatPackagePrice(pkg.price, pkg.currency);
    const templateNote = selectedTemplate
      ? ` Selected template: ${selectedTemplate.name} (${selectedTemplate.khmerName}).`
      : "";
    return `https://t.me/${telegramHandle}?text=${encodeURIComponent(
      `Hello ${BRAND.name}! I would like to order the ${pkg.name_en} Package (${priceLabel}).${templateNote}`
    )}`;
  };

  return (
    <section
      id="pricing"
      className="relative py-12 sm:py-16 bg-ivory/75 border-y border-gold/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <Reveal className="text-center max-w-2xl mx-auto">
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-bronze ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "កញ្ចប់តម្លៃសមរម្យ" : "Transparent Packages"}
          </span>
          <h2
            className={`mt-2.5 font-semibold text-emerald text-balance ${
              isKh ? "kh-section-title" : "en-section-title"
            }`}
          >
            {isKh ? (
              "កញ្ចប់តម្លៃបង់ម្តងគត់ ច្បាស់លាស់"
            ) : (
              <>
                Simple, One-Time{" "}
                <span className="italic text-bronze">Wedding Packages</span>
              </>
            )}
          </h2>
          {/* Tuned max-width + text-pretty to keep copy balanced without orphan words */}
          <p
            className={`mt-3 text-[15px] sm:text-base text-muted text-pretty max-w-[44rem] mx-auto ${
              isKh ? "font-khmer leading-[1.82]" : "leading-relaxed"
            }`}
          >
            {isKh
              ? "គ្មានថ្លៃប្រចាំខែ ឬថ្លៃលាក់បាំង។ ជ្រើសរើសកញ្ចប់របស់អ្នក ហើយផ្ញើសំណើតាមទម្រង់ ឬជជែកតាម Telegram។"
              : "No monthly subscriptions or hidden fees. Choose your package and submit an order request or message our team."}
          </p>

          {selectedTemplate && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream px-4 py-1.5 text-xs font-medium text-charcoal">
              <Sparkles className="h-3.5 w-3.5 text-bronze" />
              <span>
                {isKh ? "កំពុងជ្រើសគំរូ៖ " : "Ordering with template: "}
                <strong className="font-semibold">
                  {selectedTemplate.name}
                </strong>
              </span>
            </div>
          )}

          {editMode && onAddPackage && (
            <div className="mt-5">
              <button
                type="button"
                onClick={onAddPackage}
                className="inline-flex items-center gap-2 rounded-full bg-emerald px-5 py-2.5 text-xs font-semibold text-gold-light border border-gold/40 shadow-md hover:bg-emerald-soft"
              >
                <Plus className="h-3.5 w-3.5 text-gold" />
                <span>Add Pricing Package</span>
              </button>
            </div>
          )}
        </Reveal>

        {/* Pricing Cards — Premium shown first on mobile, aligned baselines on desktop */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {pricingPackages.map((pkg, index) => {
            const isFeatured = Boolean(pkg.is_popular);
            const isVip = pkg.name_en.toLowerCase().includes("vip");
            const features = normalizeFeaturesArray(pkg.features_array);
            const depositBreakdown = computeDepositAmounts(
              Number(pkg.price),
              pkg.currency
            );
            const priceText = depositBreakdown.fullLabel;
            const depositText =
              (pkg.currency || "USD").toUpperCase() === "KHR"
                ? depositBreakdown.depositKhr
                : depositBreakdown.depositUsd;
            const policy = getTierPolicy(pkg.name_en);

            return (
              <Reveal
                key={pkg.id}
                delayMs={index * 60}
                className={`flex ${isFeatured ? "order-first lg:order-none" : ""}`}
              >
                <div
                  className={`relative flex w-full flex-col rounded-[28px] p-6 sm:p-7 transition-all duration-300 ${
                    editMode ? "border-2 border-dashed border-gold" : ""
                  } ${
                    isFeatured
                      ? "bg-emerald text-ivory border-2 border-gold shadow-[0_22px_52px_rgba(21,63,53,0.28)] lg:-translate-y-2"
                      : isVip
                      ? "vip-shimmer-card bg-ivory text-charcoal border-2 border-gold/60 shadow-[0_14px_34px_rgba(127,98,36,0.14)] hover:border-gold"
                      : "bg-ivory text-charcoal border border-gold/25 shadow-[0_8px_26px_rgba(21,63,53,0.05)] hover:border-gold/60"
                  }`}
                >
                  {/* Admin Edit Card Button */}
                  {editMode && onEditPackage && (
                    <button
                      type="button"
                      onClick={() => onEditPackage(pkg)}
                      className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-charcoal shadow-md hover:brightness-105"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit Card</span>
                    </button>
                  )}

                  {/* Top Badge — invisible spacer pill on Basic keeps ALL 3 titles/prices aligned */}
                  {isFeatured ? (
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold mb-4 bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{isKh ? "ពេញនិយមបំផុត" : "Most Popular"}</span>
                    </div>
                  ) : isVip ? (
                    <div className="inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold mb-4 bg-cream-dark text-bronze border border-gold/35">
                      <Crown className="h-3.5 w-3.5" />
                      <span>{isKh ? "សេវាកម្ម VIP" : "Bespoke Concierge"}</span>
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="invisible inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold mb-4 border"
                    >
                      <span>Spacer</span>
                    </div>
                  )}

                  {/* Title & Price — exact same horizontal baseline across all 3 cards */}
                  <div>
                    <h3 className="font-serif text-2xl font-semibold">
                      {pkg.name_en}
                    </h3>
                    <p
                      className={`font-khmer text-xs font-medium mt-1 ${
                        isFeatured ? "text-gold-light" : "text-bronze"
                      }`}
                    >
                      {translatePackageKh(pkg.name_en, pkg.name_kh)}
                    </p>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-serif text-4xl sm:text-[2.85rem] font-semibold tracking-tight tabular-nums">
                      {priceText}
                    </span>
                    <span
                      className={`text-xs uppercase tracking-wider ${
                        isFeatured ? "text-ivory/75" : "text-muted"
                      }`}
                    >
                      / one-time
                    </span>
                  </div>

                  {/* Deposit Summary — single Khmer primary + small EN subline (no duplicate text) */}
                  <div
                    className={`mt-2.5 space-y-0.5 text-xs leading-relaxed ${
                      isFeatured ? "text-ivory/90" : "text-muted"
                    }`}
                  >
                    {isKh ? (
                      <>
                        <p className="font-khmer font-medium text-[13px] tabular-nums">
                          {`កក់ ៥០% (${depositText})  •  ${policy.hostingLabelKh}`}
                        </p>
                        <p
                          className={`text-[11px] tabular-nums ${
                            isFeatured ? "text-gold-light/90" : "text-muted"
                          }`}
                        >
                          {`50% deposit (${depositText})  •  50% on approval`}
                        </p>
                      </>
                    ) : (
                      <p className="font-medium tabular-nums">
                        {`50% deposit (${depositText})  •  50% on approval  •  ${policy.hostingLabelEn}`}
                      </p>
                    )}
                  </div>

                  <div
                    className={`my-5 h-px ${
                      isFeatured ? "bg-gold/30" : "bg-gold/25"
                    }`}
                  />

                  {/* Feature Comparison List — readable excluded items with crisp minus icon */}
                  <ul className="space-y-3 flex-1">
                    {features.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-start gap-2.5 text-sm leading-snug ${
                          feat.included
                            ? isFeatured
                              ? "text-ivory/95"
                              : "text-charcoal/90"
                            : isFeatured
                            ? "text-ivory/85 line-through decoration-ivory/60"
                            : "text-[#5C574D] line-through decoration-[#7A7468]/70"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            feat.included
                              ? isFeatured
                                ? "bg-gold/25 text-gold-light"
                                : "bg-emerald/10 text-emerald"
                              : isFeatured
                              ? "bg-white/15 text-ivory/90"
                              : "bg-cream-dark text-[#5C574D]"
                          }`}
                        >
                          {feat.included ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Minus className="h-3 w-3" />
                          )}
                        </span>
                        <span className={isKh ? "font-khmer leading-[1.65]" : ""}>
                          {translateFeatureLabel(feat.label, lang)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Order CTAs */}
                  <div className="mt-7 flex flex-col gap-2.5">
                    {onOrderPackage ? (
                      <button
                        type="button"
                        onClick={() => onOrderPackage(pkg)}
                        className={`inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300 ${
                          isFeatured
                            ? "bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal shadow-[0_12px_28px_rgba(200,163,92,0.34)] hover:brightness-105 hover:-translate-y-0.5"
                            : "bg-emerald text-ivory hover:bg-emerald-soft hover:-translate-y-0.5"
                        }`}
                      >
                        <Sparkles className="h-4 w-4" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? "បញ្ជាទិញឥឡូវ" : "Order Now"}
                        </span>
                      </button>
                    ) : null}

                    <a
                      href={buildTelegramUrl(pkg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                        isFeatured
                          ? "border border-gold/40 text-gold-light hover:bg-white/10"
                          : "border border-emerald/25 text-emerald hover:bg-cream"
                      }`}
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh ? "សួរតាម Telegram" : "Quick Chat on Telegram"}
                      </span>
                    </a>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Compact Before You Order Block (owner-supplied config or honest fallback) */}
        <Reveal className="mt-8" delayMs={70}>
          <BeforeYouOrderBlock lang={lang} showPolicyLinks />
        </Reveal>

        {/* Terms Summary Strip — Khmer primary with English sublines (FAQ pattern) */}
        <Reveal className="mt-5" delayMs={100}>
          <div className="rounded-3xl border border-gold/25 bg-cream/85 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-bronze shrink-0 mt-0.5" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-[13px] text-muted leading-relaxed flex-1">
                <div>
                  <p className={`font-semibold text-charcoal ${isKh ? "font-khmer text-sm leading-relaxed" : ""}`}>
                    {isKh ? "បង់ប្រាក់ ៥០% / ៥០%" : "50/50 Milestone Payment"}
                  </p>
                  <p className={`text-xs font-medium text-bronze mt-0.5 ${isKh ? "" : "font-khmer"}`}>
                    {isKh ? "50/50 Milestone Payment" : "បង់ប្រាក់ ៥០% / ៥០%"}
                  </p>
                  <p className={`mt-1.5 text-charcoal/85 ${isKh ? "font-khmer leading-[1.8]" : "leading-relaxed"}`}>
                    {isKh
                      ? "កក់ ៥០% ដើម្បីចាប់ផ្តើមរចនា និងបង់ ៥០% ដែលនៅសល់ក្រោយពីអ្នកពិនិត្យ និងអនុម័តធៀបការរួចរាល់។"
                      : "Pay 50% deposit to begin design and the remaining 50% only after you review and approve your invitation."}
                  </p>
                  {isKh && (
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      50% to start, 50% after you approve the final draft.
                    </p>
                  )}
                </div>
                <div>
                  <p className={`font-semibold text-charcoal ${isKh ? "font-khmer text-sm leading-relaxed" : ""}`}>
                    {isKh ? "រយៈពេលដំណើរការ & បន្តសុពលភាព" : "Hosting Duration & Renewal"}
                  </p>
                  <p className={`text-xs font-medium text-bronze mt-0.5 ${isKh ? "" : "font-khmer"}`}>
                    {isKh ? "Hosting Duration & Renewal" : "រយៈពេលដំណើរការ & បន្តសុពលភាព"}
                  </p>
                  <p className={`mt-1.5 text-charcoal/85 ${isKh ? "font-khmer leading-[1.8]" : "leading-relaxed"}`}>
                    {isKh
                      ? "កញ្ចប់ Basic ដំណើរការ ៦ ខែក្រោយថ្ងៃរៀបការ។ កញ្ចប់ Premium និង VIP Custom ដំណើរការ ១២ ខែ។ អាចទាក់ទង Telegram ដើម្បីបន្តសុពលភាព។"
                      : "Basic stays live for 6 months after your wedding; Premium & VIP Custom stay live for 12 months. Message us on Telegram for optional renewal pricing."}
                  </p>
                  {isKh && (
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      6 months (Basic) or 12 months (Premium/VIP) post-wedding.
                    </p>
                  )}
                </div>
                <div>
                  <p className={`font-semibold text-charcoal ${isKh ? "font-khmer text-sm leading-relaxed" : ""}`}>
                    {isKh ? "ដែនផ្ទាល់ខ្លួន (.com) សម្រាប់ VIP" : "VIP Custom Domain Policy"}
                  </p>
                  <p className={`text-xs font-medium text-bronze mt-0.5 ${isKh ? "" : "font-khmer"}`}>
                    {isKh ? "VIP Custom Domain Policy" : "ដែនផ្ទាល់ខ្លួន (.com) សម្រាប់ VIP"}
                  </p>
                  <p className={`mt-1.5 text-charcoal/85 ${isKh ? "font-khmer leading-[1.8]" : "leading-relaxed"}`}>
                    {isKh
                      ? "រួមបញ្ចូលការចុះឈ្មោះដែន (.com) ឆ្នាំទី ១ ក្នុងកញ្ចប់ VIP Custom។ លក្ខខណ្ឌផ្ទេរកម្មសិទ្ធិ និងបន្តប្រចាំឆ្នាំនឹងបញ្ជាក់តាម Telegram មុនពេលបញ្ជាទិញ។"
                      : "Year 1 registration is included in VIP Custom. Domain ownership transfer and annual renewal terms are confirmed on Telegram before you order."}
                  </p>
                  {isKh && (
                    <p className="mt-1 text-xs text-muted leading-relaxed">
                      Year-1 registration included; renewal terms confirmed on Telegram.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
