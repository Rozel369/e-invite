"use client";

import { motion } from "framer-motion";
import { Check, Minus, Send, Sparkles, Crown, Pencil, Plus, ShieldCheck } from "lucide-react";
import type { WeddingTemplate } from "@/data/landing-data";
import { BRAND } from "@/lib/brand";
import {
  translateFeatureLabel,
  translatePackageKh,
  type SiteLang,
} from "@/lib/i18n/translations";
import { getTierPolicy } from "@/lib/pricing/tiers";
import {
  formatPackagePrice,
  normalizeFeaturesArray,
  type PricingPackageRow,
  type SiteSettingsRow,
} from "@/lib/supabase/types";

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
      className="relative py-20 sm:py-28 bg-ivory/75 border-t border-gold/15"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto"
        >
          <span
            className={`inline-block text-xs font-semibold tracking-wider text-gold-dark ${
              isKh ? "font-khmer" : "uppercase"
            }`}
          >
            {isKh ? "កញ្ចប់តម្លៃសមរម្យ" : "Transparent Packages"}
          </span>
          <h2
            className={`mt-3 font-semibold text-charcoal leading-tight ${
              isKh
                ? "font-khmer-display text-2xl sm:text-3xl leading-relaxed"
                : "font-serif text-3xl sm:text-4xl lg:text-[2.6rem]"
            }`}
          >
            {isKh ? (
              "កញ្ចប់តម្លៃបង់ម្តងគត់ ច្បាស់លាស់"
            ) : (
              <>
                Simple, One-Time{" "}
                <span className="italic text-gold-dark">Wedding Packages</span>
              </>
            )}
          </h2>
          <p
            className={`mt-4 text-sm sm:text-base text-muted leading-relaxed ${
              isKh ? "font-khmer" : ""
            }`}
          >
            {isKh
              ? "គ្មានថ្លៃប្រចាំខែ ឬថ្លៃលាក់បាំង។ ជ្រើសរើសកញ្ចប់របស់អ្នក ហើយបញ្ជូនសំណើ ឬផ្ញើសារមកកាន់ក្រុមការងារតាម Telegram។"
              : "No monthly subscriptions or hidden fees. Choose your package and submit an order request or message our team on Telegram."}
          </p>

          {selectedTemplate && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream px-4 py-1.5 text-xs font-medium text-charcoal">
              <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
              <span>
                Ordering with template:{" "}
                <strong className="font-semibold">
                  {selectedTemplate.name}
                </strong>
              </span>
            </div>
          )}

          {editMode && onAddPackage && (
            <div className="mt-6">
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
        </motion.div>

        {/* Pricing Cards */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {pricingPackages.map((pkg, index) => {
            const isFeatured = Boolean(pkg.is_popular);
            const features = normalizeFeaturesArray(pkg.features_array);
            const priceText = formatPackagePrice(pkg.price, pkg.currency);
            const depositText = formatPackagePrice(
              Number(pkg.price) / 2,
              pkg.currency
            );
            const policy = getTierPolicy(pkg.name_en);

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative flex flex-col rounded-[30px] p-7 sm:p-8 transition-all duration-300 ${
                  editMode ? "border-2 border-dashed border-gold" : ""
                } ${
                  isFeatured
                    ? "bg-emerald text-ivory border-2 border-gold shadow-[0_26px_60px_rgba(21,63,53,0.28)] lg:-translate-y-3"
                    : "bg-ivory text-charcoal border border-gold/25 shadow-[0_10px_30px_rgba(28,27,26,0.04)] hover:border-gold/55"
                }`}
              >
                {/* Admin Edit Card Button */}
                {editMode && onEditPackage && (
                  <button
                    type="button"
                    onClick={() => onEditPackage(pkg)}
                    className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[11px] font-semibold text-charcoal shadow-md hover:brightness-105"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit Card</span>
                  </button>
                )}

                {/* Badge */}
                {isFeatured ? (
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold mb-5 bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal">
                    <Sparkles className="h-3 w-3" />
                    <span>Most Popular</span>
                  </div>
                ) : pkg.name_en.toLowerCase().includes("vip") ? (
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-semibold mb-5 bg-cream-dark text-gold-dark border border-gold/30">
                    <Crown className="h-3 w-3" />
                    <span>Bespoke Concierge</span>
                  </div>
                ) : null}

                {/* Title & Price — unified naming logic (Basic / Premium / VIP Custom) */}
                <div className={!isFeatured ? "mt-2" : ""}>
                  <h3 className="font-serif text-2xl font-semibold">
                    {pkg.name_en}
                  </h3>
                  <p
                    className={`font-khmer text-xs mt-1 ${
                      isFeatured ? "text-gold-light" : "text-gold-dark"
                    }`}
                  >
                    {translatePackageKh(pkg.name_en, pkg.name_kh)}
                  </p>
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight">
                    {priceText}
                  </span>
                  <span
                    className={`text-xs uppercase tracking-wider ${
                      isFeatured ? "text-ivory/65" : "text-muted"
                    }`}
                  >
                    / one-time
                  </span>
                </div>

                {/* Transparent Payment & Hosting Summary */}
                <div
                  className={`mt-3 space-y-1 text-xs ${
                    isFeatured ? "text-ivory/75" : "text-muted"
                  }`}
                >
                  <p className="font-medium">
                    50% deposit to start: <strong className={isFeatured ? "text-gold-light" : "text-charcoal"}>{depositText}</strong> • 50% on approval
                  </p>
                  <p className="font-khmer text-[11px]">
                    កក់ ៥០% ដើម្បីចាប់ផ្តើម • {policy.hostingLabelKh}
                  </p>
                </div>

                <div
                  className={`my-6 h-px ${
                    isFeatured ? "bg-gold/25" : "bg-gold/20"
                  }`}
                />

                {/* Feature Comparison List */}
                <ul className="space-y-3.5 flex-1">
                  {features.map((feat) => (
                    <li
                      key={feat.label}
                      className={`flex items-start gap-3 text-sm ${
                        feat.included
                          ? isFeatured
                            ? "text-ivory/90"
                            : "text-charcoal/90"
                          : isFeatured
                          ? "text-ivory/35 line-through"
                          : "text-muted/50 line-through"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          feat.included
                            ? isFeatured
                              ? "bg-gold/20 text-gold-light"
                              : "bg-gold/15 text-gold-dark"
                            : isFeatured
                            ? "bg-white/5 text-ivory/30"
                            : "bg-cream-dark text-muted/40"
                        }`}
                      >
                        {feat.included ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Minus className="h-3 w-3" />
                        )}
                      </span>
                      <span className={isKh ? "font-khmer" : ""}>
                        {translateFeatureLabel(feat.label, lang)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Order CTAs */}
                <div className="mt-8 flex flex-col gap-2.5">
                  {onOrderPackage ? (
                    <button
                      type="button"
                      onClick={() => onOrderPackage(pkg)}
                      className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm font-semibold transition-all duration-300 ${
                        isFeatured
                          ? "bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal shadow-[0_12px_28px_rgba(198,161,91,0.32)] hover:brightness-105 hover:-translate-y-0.5"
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
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors ${
                      isFeatured
                        ? "border border-gold/35 text-gold-light hover:bg-white/10"
                        : "border border-gold/30 text-charcoal/80 hover:bg-cream"
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className={isKh ? "font-khmer" : ""}>
                      {isKh ? "សួរតាម Telegram" : "Quick Chat on Telegram"}
                    </span>
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* TODO(owner): Confirm exact hosting renewal price after 6/12 months & VIP custom domain ownership/renewal cost. */}
        <div className="mt-10 rounded-3xl border border-gold/25 bg-cream/80 p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-muted leading-relaxed flex-1">
              <div>
                <p className="font-semibold text-charcoal">
                  50/50 Milestone Payment
                </p>
                <p className="font-khmer text-[11px] text-gold-dark mt-0.5">
                  បង់ប្រាក់ ៥០% / ៥០%
                </p>
                <p className="mt-1">
                  Pay 50% deposit to begin design and the remaining 50% only
                  after you review and approve your invitation.
                </p>
              </div>
              <div>
                <p className="font-semibold text-charcoal">
                  Hosting Duration &amp; Renewal
                </p>
                <p className="font-khmer text-[11px] text-gold-dark mt-0.5">
                  រយៈពេលដំណើរការ &amp; បន្តសុពលភាព
                </p>
                <p className="mt-1">
                  Basic stays live for 6 months after your wedding; Premium &amp;
                  VIP Custom stay live for 12 months. Message us on Telegram for
                  optional renewal pricing.
                </p>
              </div>
              <div>
                <p className="font-semibold text-charcoal">
                  VIP Custom Domain Policy
                </p>
                <p className="font-khmer text-[11px] text-gold-dark mt-0.5">
                  ដែនផ្ទាល់ខ្លួន (.com) សម្រាប់ VIP
                </p>
                <p className="mt-1">
                  Year 1 registration is included in VIP Custom. Domain
                  ownership transfer and annual renewal terms are confirmed on
                  Telegram before you order.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
