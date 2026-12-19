"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Sparkles,
  Send,
  Check,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Calendar,
  Phone,
  Palette,
  FileText,
  Copy,
  QrCode,
  ShieldCheck,
  Heart,
} from "lucide-react";
import { submitQuickOrderAction } from "@/app/actions/orders";
import {
  translatePackageKh,
  translateTierLabel,
} from "@/lib/i18n/translations";
import {
  isTemplateAllowedForPackage,
  normalizeTierName,
} from "@/lib/pricing/tiers";
import {
  formatPackagePrice,
  sortTemplatesDeterministically,
  type PricingPackageRow,
  type SiteSettingsRow,
  type TemplateRow,
} from "@/lib/supabase/types";
import {
  buildCustomerTelegramUrl,
  DEFAULT_TELEGRAM_HANDLE,
  formatCoupleNames,
  formatCustomerTelegramSummary,
  type OrderSummaryPayload,
} from "@/lib/telegram/format";

export interface QuickOrderDrawerProps {
  open: boolean;
  onClose: () => void;
  templates: TemplateRow[];
  pricingPackages: PricingPackageRow[];
  siteSettings: SiteSettingsRow;
  initialTemplateTitle?: string | null;
  initialPackageName?: string | null;
  lang?: "kh" | "en";
}

const KHR_PER_USD = 4100;

function resolveInitialPackage(
  packages: PricingPackageRow[],
  preferredName?: string | null
): string {
  if (preferredName) {
    const exact = packages.find(
      (p) => p.name_en.toLowerCase() === preferredName.toLowerCase()
    );
    if (exact) return exact.name_en;
  }
  const popular = packages.find((p) => p.is_popular);
  return popular?.name_en ?? packages[0]?.name_en ?? "Premium";
}

function formatDepositAmounts(pkg: PricingPackageRow | undefined): {
  fullLabel: string;
  depositUsd: string;
  depositKhr: string;
  depositSummary: string;
} {
  if (!pkg) {
    return {
      fullLabel: "$59",
      depositUsd: "$29.50",
      depositKhr: "120,950 ៛",
      depositSummary: "$29.50 (50% deposit)",
    };
  }

  const fullLabel = formatPackagePrice(pkg.price, pkg.currency);
  const half = Number(pkg.price) / 2;
  const code = (pkg.currency || "USD").toUpperCase();

  if (code === "KHR") {
    const khrRounded = Math.round(half);
    const usdApprox = (half / KHR_PER_USD).toFixed(2);
    return {
      fullLabel,
      depositUsd: `$${usdApprox}`,
      depositKhr: `${khrRounded.toLocaleString("en-US")} ៛`,
      depositSummary: `${khrRounded.toLocaleString("en-US")} ៛ (50% deposit)`,
    };
  }

  const usdFormatted = Number.isInteger(half)
    ? `$${half.toLocaleString("en-US")}`
    : `$${half.toFixed(2)}`;
  const khrApprox = `${Math.round(half * KHR_PER_USD).toLocaleString("en-US")} ៛`;

  return {
    fullLabel,
    depositUsd: usdFormatted,
    depositKhr: khrApprox,
    depositSummary: `${usdFormatted} / ${khrApprox}`,
  };
}

export function QuickOrderDrawer(props: QuickOrderDrawerProps) {
  const { open, onClose } = props;

  // Escape key & scroll lock while drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const drawerKey = `${props.initialTemplateTitle ?? ""}-${
    props.initialPackageName ?? ""
  }`;

  return (
    <AnimatePresence>
      {open && <QuickOrderDrawerBody key={drawerKey} {...props} />}
    </AnimatePresence>
  );
}

function QuickOrderDrawerBody({
  onClose,
  templates,
  pricingPackages,
  siteSettings,
  initialTemplateTitle,
  initialPackageName,
  lang = "kh",
}: QuickOrderDrawerProps) {
  const isKh = lang === "kh";
  // Never prefill sample couple names — customers always enter their own real details.
  const [groomName, setGroomName] = useState("");
  const [brideName, setBrideName] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [phone, setPhone] = useState("");
  const [venue, setVenue] = useState("");
  const [ceremonyTime, setCeremonyTime] = useState("");
  const [receptionTime, setReceptionTime] = useState("");
  const [guestCountEstimate, setGuestCountEstimate] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(
    initialTemplateTitle || templates[0]?.title || ""
  );
  const [selectedPackage, setSelectedPackage] = useState(() =>
    resolveInitialPackage(pricingPackages, initialPackageName)
  );
  const [specialNotes, setSpecialNotes] = useState("");
  // Honeypot anti-bot field (hidden from real visitors)
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderRef: string;
    payload: OrderSummaryPayload;
    telegramNotified: boolean;
  } | null>(null);

  const [khqrCurrency, setKhqrCurrency] = useState<"USD" | "KHR">("USD");
  const [copiedKey, setCopiedKey] = useState<"ref" | "phone" | "summary" | null>(
    null
  );

  const activePackageObj = useMemo(
    () =>
      pricingPackages.find(
        (p) => p.name_en.toLowerCase() === selectedPackage.toLowerCase()
      ) ?? pricingPackages[0],
    [pricingPackages, selectedPackage]
  );

  const depositInfo = useMemo(
    () => formatDepositAmounts(activePackageObj),
    [activePackageObj]
  );

  const orderedTemplates = useMemo(
    () => sortTemplatesDeterministically(templates),
    [templates]
  );

  const selectedTemplateRow = useMemo(
    () =>
      orderedTemplates.find(
        (t) =>
          t.title.toLowerCase() === selectedTemplate.toLowerCase() ||
          t.slug.toLowerCase() === selectedTemplate.toLowerCase()
      ) ?? null,
    [orderedTemplates, selectedTemplate]
  );

  const requiredTemplateTier =
    selectedTemplateRow?.demo_config_json?.tier ?? null;

  const templateOptions = useMemo(() => {
    const titles = orderedTemplates.map((t) => {
      const tier = t.demo_config_json?.tier ?? "Premium";
      return {
        title: t.title,
        tier,
        label: `${t.title}${
          t.demo_config_json?.khmerName
            ? ` (${t.demo_config_json.khmerName})`
            : ""
        } — ${tier}`,
      };
    });
    if (
      selectedTemplate &&
      selectedTemplate !== "Decide later with concierge" &&
      !titles.some((item) => item.title === selectedTemplate)
    ) {
      titles.unshift({
        title: selectedTemplate,
        tier: "Premium",
        label: selectedTemplate,
      });
    }
    return titles;
  }, [orderedTemplates, selectedTemplate]);

  // If user switches to a template requiring a higher tier, auto-upgrade package selection
  const handleTemplateChange = (nextTitle: string) => {
    setSelectedTemplate(nextTitle);
    const tpl = orderedTemplates.find((t) => t.title === nextTitle);
    const reqTier = tpl?.demo_config_json?.tier;
    if (reqTier && !isTemplateAllowedForPackage(reqTier, selectedPackage)) {
      const matchingPkg = pricingPackages.find(
        (p) => normalizeTierName(p.name_en) === normalizeTierName(reqTier)
      );
      if (matchingPkg) setSelectedPackage(matchingPkg.name_en);
    }
  };

  const telegramHandle =
    (siteSettings.telegram_username || DEFAULT_TELEGRAM_HANDLE)
      .trim()
      .replace(/^@/, "") || DEFAULT_TELEGRAM_HANDLE;

  const handleCopy = async (
    value: string,
    key: "ref" | "phone" | "summary"
  ) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for non-HTTPS contexts
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!groomName.trim() || !brideName.trim()) {
      setError(
        isKh
          ? "សូមបញ្ចូលឈ្មោះកូនកំលោះ និងកូនក្រមុំ។"
          : "Please enter both the Groom and Bride names."
      );
      return;
    }
    if (!weddingDate.trim()) {
      setError(
        isKh
          ? "សូមជ្រើសរើសថ្ងៃរៀបការ (ថ្ងៃ/ខែ/ឆ្នាំ)។"
          : "Please select your wedding date (dd/mm/yyyy)."
      );
      return;
    }
    if (!phone.trim()) {
      setError(
        isKh
          ? "សូមបញ្ចូលលេខទូរស័ព្ទ ឬ Telegram។"
          : "Please enter your Phone or Telegram number."
      );
      return;
    }
    if (!consentAccepted) {
      setError(
        isKh
          ? "សូមធីកយល់ព្រមលើលក្ខខណ្ឌសេវាកម្ម និងគោលការណ៍ឯកជនភាព។"
          : "Please agree to the Terms of Service and Privacy Policy."
      );
      return;
    }

    if (
      requiredTemplateTier &&
      !isTemplateAllowedForPackage(requiredTemplateTier, selectedPackage)
    ) {
      setError(
        `គំរូ "${selectedTemplate}" តម្រូវឱ្យប្រើកញ្ចប់ ${requiredTemplateTier} ឡើងទៅ។ / "${selectedTemplate}" requires the ${requiredTemplateTier} package or higher.`
      );
      return;
    }

    setSubmitting(true);

    const payload: OrderSummaryPayload = {
      groomName: groomName.trim(),
      brideName: brideName.trim(),
      weddingDate: weddingDate.trim(),
      phone: phone.trim(),
      venue: venue.trim() || undefined,
      ceremonyTime: ceremonyTime.trim() || undefined,
      receptionTime: receptionTime.trim() || undefined,
      guestCountEstimate: guestCountEstimate.trim() || undefined,
      selectedTemplate: selectedTemplate || "Decide later with concierge",
      selectedPackage: activePackageObj?.name_en ?? selectedPackage,
      packagePriceLabel: depositInfo.fullLabel,
      depositLabel: depositInfo.depositSummary,
      specialNotes: specialNotes.trim() || undefined,
    };

    try {
      const result = await submitQuickOrderAction({
        groomName: payload.groomName,
        brideName: payload.brideName,
        weddingDate: payload.weddingDate,
        phone: payload.phone,
        venue: payload.venue,
        ceremonyTime: payload.ceremonyTime,
        receptionTime: payload.receptionTime,
        guestCountEstimate: payload.guestCountEstimate,
        consentAccepted,
        selectedTemplate: payload.selectedTemplate,
        selectedPackage: payload.selectedPackage,
        specialNotes: payload.specialNotes,
        website,
      });
      setSubmitting(false);

      if (!result.ok) {
        setError(
          result.error ?? "Unable to submit your order. Please try again."
        );
        return;
      }

      const orderRef = result.orderRef ?? "ORD-EINVITE";
      setConfirmedOrder({
        orderRef,
        payload: {
          ...payload,
          orderRef,
          packagePriceLabel:
            result.packagePriceLabel ?? payload.packagePriceLabel,
          depositLabel: result.depositLabel ?? payload.depositLabel,
        },
        telegramNotified: Boolean(result.telegramNotified),
      });
    } catch {
      setSubmitting(false);
      setError(
        "Unable to submit your order right now. Please try again or contact us on Telegram."
      );
    }
  };

  const confirmedTelegramUrl = confirmedOrder
    ? buildCustomerTelegramUrl(confirmedOrder.payload, telegramHandle)
    : "";

  const confirmedSummaryText = confirmedOrder
    ? formatCustomerTelegramSummary(confirmedOrder.payload)
    : "";

  return (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Order and Customize E-Invite"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/65 backdrop-blur-sm"
          />

          {/* Slide-Over Luxury Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex h-full w-full max-w-lg flex-col bg-ivory border-l border-gold/30 shadow-[0_24px_80px_rgba(28,27,26,0.32)]"
          >
            {/* Sticky Header */}
            <div className="shrink-0 flex items-start justify-between gap-4 border-b border-gold/20 bg-ivory/95 px-5 sm:px-6 py-4 backdrop-blur-md">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-cream px-3 py-1 text-[11px] font-semibold text-gold-dark">
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {confirmedOrder
                      ? "Order Confirmed • KHQR Deposit"
                      : "Quick Order • Customize E-Invite"}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-charcoal leading-tight">
                  {confirmedOrder
                    ? "Your Order is Reserved!"
                    : "Customize Your E-Invite"}
                </h2>
                <p className="font-khmer text-xs text-gold-dark mt-0.5">
                  {confirmedOrder
                    ? "សូមអរគុណ! ការបញ្ជាទិញត្រូវបានកត់ត្រាដោយជោគជ័យ"
                    : "បំពេញព័ត៌មានអាពាហ៍ពិពាហ៍ • រួចរាល់ក្នុងរយៈពេល ២៤ ម៉ោង"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Quick Order drawer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-cream text-charcoal hover:bg-cream-dark transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6 py-5">
              <AnimatePresence mode="wait">
                {confirmedOrder ? (
                  <motion.div
                    key="confirmation"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    {/* Success Banner + Order Reference */}
                    <div className="rounded-3xl border border-gold/35 bg-cream p-5">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-charcoal text-gold-light shadow-xs">
                          <CheckCircle2 className="h-5 w-5 text-gold" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-serif text-lg font-semibold text-charcoal">
                              Order Saved Successfully
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(confirmedOrder.orderRef, "ref")
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ivory px-2.5 py-1 text-[11px] font-mono font-semibold text-gold-dark hover:bg-gold/10 transition-colors"
                            >
                              {copiedKey === "ref" ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <span>#{confirmedOrder.orderRef}</span>
                                  <Copy className="h-3 w-3" />
                                </>
                              )}
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-muted leading-relaxed">
                            Your details for{" "}
                            <strong className="text-charcoal">
                              {formatCoupleNames(
                                confirmedOrder.payload.groomName,
                                confirmedOrder.payload.brideName
                              )}
                            </strong>{" "}
                            have been logged
                            {confirmedOrder.telegramNotified
                              ? " and our concierge has been notified instantly."
                              : ". Complete the KHQR deposit below or tap Telegram to start right away."}
                          </p>
                        </div>
                      </div>

                      {/* Compact Summary Grid */}
                      <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-gold/20 pt-4 text-xs">
                        <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                          <dt className="text-[10px] uppercase tracking-wider text-muted">
                            Template
                          </dt>
                          <dd className="mt-0.5 font-semibold text-charcoal truncate">
                            {confirmedOrder.payload.selectedTemplate}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                          <dt className="text-[10px] uppercase tracking-wider text-muted">
                            Package
                          </dt>
                          <dd className="mt-0.5 font-semibold text-charcoal truncate">
                            {confirmedOrder.payload.selectedPackage} (
                            {confirmedOrder.payload.packagePriceLabel})
                          </dd>
                        </div>
                        <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                          <dt className="text-[10px] uppercase tracking-wider text-muted">
                            Wedding Date
                          </dt>
                          <dd className="mt-0.5 font-semibold text-charcoal">
                            {confirmedOrder.payload.weddingDate}
                          </dd>
                        </div>
                        <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                          <dt className="text-[10px] uppercase tracking-wider text-muted">
                            Phone / Telegram
                          </dt>
                          <dd className="mt-0.5 font-semibold text-charcoal truncate">
                            {confirmedOrder.payload.phone}
                          </dd>
                        </div>
                        {confirmedOrder.payload.specialNotes && (
                          <div className="col-span-2 rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                            <dt className="text-[10px] uppercase tracking-wider text-muted">
                              Special Notes
                            </dt>
                            <dd className="mt-0.5 text-charcoal/90 leading-relaxed">
                              {confirmedOrder.payload.specialNotes}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    {/* KHQR Payment / Deposit Card */}
                    <div className="overflow-hidden rounded-[26px] border border-gold/35 bg-ivory shadow-sm">
                      {/* Authentic KHQR Red Header */}
                      <div className="bg-[#C8102E] px-5 py-3.5 text-white flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <QrCode className="h-4 w-4" />
                            <span className="text-sm font-bold tracking-[0.2em]">
                              KHQR
                            </span>
                          </div>
                          <p className="font-khmer text-[11px] text-white/85 mt-0.5">
                            ប្រាក់កក់ ៥០% • 50% Deposit Payment
                          </p>
                        </div>
                        <div className="inline-flex rounded-full bg-white/15 p-0.5 text-[11px] font-semibold">
                          {(["USD", "KHR"] as const).map((curr) => (
                            <button
                              key={curr}
                              type="button"
                              onClick={() => setKhqrCurrency(curr)}
                              className={`rounded-full px-3 py-1 transition-all ${
                                khqrCurrency === curr
                                  ? "bg-white text-[#C8102E] shadow-xs"
                                  : "text-white/85 hover:text-white"
                              }`}
                            >
                              {curr}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-5 text-center">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Recommended 50% Deposit to Begin Design
                        </p>
                        <p className="mt-1 font-serif text-3xl font-semibold text-charcoal">
                          {khqrCurrency === "USD"
                            ? depositInfo.depositUsd
                            : depositInfo.depositKhr}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          Total Package: {depositInfo.fullLabel} • Remaining 50%
                          upon final approval
                        </p>

                        {/* Uploaded Admin KHQR Image OR Honest Telegram Handoff (no fake QR code) */}
                        {siteSettings.khqr_image_url ? (
                          <div className="mx-auto mt-4 max-w-[220px] overflow-hidden rounded-2xl border-2 border-charcoal/10 bg-white p-2 shadow-inner">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={siteSettings.khqr_image_url}
                              alt="E-Invite KHQR Payment Code"
                              className="w-full h-auto rounded-xl object-contain"
                            />
                          </div>
                        ) : (
                          <div className="mx-auto mt-4 rounded-2xl border border-dashed border-gold/50 bg-cream px-5 py-6 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                              <Send className="h-5 w-5" />
                            </div>
                            <p className="mt-3 font-khmer text-sm font-semibold text-charcoal">
                              KHQR ផ្លូវការនឹងផ្ញើជូនតាម Telegram
                            </p>
                            <p className="mt-1 text-xs text-muted leading-relaxed">
                              Official KHQR will be sent via Telegram after you
                              tap the button below so you always receive our
                              verified payment code.
                            </p>
                          </div>
                        )}

                        {/* Merchant / Payment Reference Row */}
                        <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-gold/25 bg-cream px-3.5 py-2.5 text-left">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-muted">
                              E-Invite Studio • ABA / Bakong
                            </p>
                            <p className="text-xs font-semibold text-charcoal tabular-nums">
                              {siteSettings.contact_phone} • Remark:{" "}
                              <span className="font-mono text-gold-dark">
                                {confirmedOrder.orderRef}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(siteSettings.contact_phone, "phone")
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-charcoal px-2.5 py-1 text-[11px] font-semibold text-ivory hover:bg-charcoal-soft"
                          >
                            {copiedKey === "phone" ? (
                              <>
                                <Check className="h-3 w-3 text-gold-light" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-gold-light" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
                          <ShieldCheck className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                          <span>
                            Scan with ABA, ACLEDA, Wing, or any Bakong app, then
                            send your receipt via Telegram below.
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Primary One-Click Send Details to Telegram CTA */}
                    <div className="space-y-2.5 pt-1">
                      <a
                        href={confirmedTelegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-4 px-6 text-sm font-semibold text-charcoal shadow-[0_14px_30px_rgba(198,161,91,0.35)] transition-transform hover:-translate-y-0.5 hover:brightness-105"
                      >
                        <Send className="h-4 w-4" />
                        <span>Send Details to Telegram (@{telegramHandle})</span>
                      </a>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(confirmedSummaryText, "summary")
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold/35 bg-cream py-2.5 px-4 text-xs font-semibold text-charcoal hover:bg-cream-dark transition-colors"
                        >
                          {copiedKey === "summary" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-gold-dark" />
                              <span>Summary Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-gold-dark" />
                              <span>Copy Summary</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex items-center justify-center rounded-full border border-charcoal/15 py-2.5 px-4 text-xs font-semibold text-muted hover:text-charcoal transition-colors"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="order-form"
                    id="quick-order-form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    {error && (
                      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Honeypot field — hidden from humans, catches automated bots */}
                    <div aria-hidden="true" className="hidden">
                      <label htmlFor="quick-order-website">Website</label>
                      <input
                        id="quick-order-website"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    {/* 1. Groom & Bride Names */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                          <Heart className="h-3.5 w-3.5 text-gold-dark" />
                          <span>Groom &amp; Bride Names</span>
                        </label>
                        {(groomName.trim() || brideName.trim()) && (
                          <span className="text-[11px] font-serif italic text-gold-dark">
                            {formatCoupleNames(groomName, brideName)}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={groomName}
                          onChange={(e) => setGroomName(e.target.value)}
                          placeholder="Groom Name (e.g. Sovann)"
                          aria-label="Groom Name"
                          className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:bg-ivory focus:outline-none transition-colors"
                        />
                        <input
                          type="text"
                          required
                          value={brideName}
                          onChange={(e) => setBrideName(e.target.value)}
                          placeholder="Bride Name (e.g. Bopha)"
                          aria-label="Bride Name"
                          className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:bg-ivory focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* 2 & 3. Wedding Date (dd/mm/yyyy hint) + Phone/Telegram */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="quick-order-date"
                          className="mb-1.5 flex items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted"
                        >
                          <span className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                            <span className={isKh ? "font-khmer normal-case" : ""}>
                              {isKh ? "ថ្ងៃរៀបការ" : "Wedding Date"}
                            </span>
                          </span>
                          <span className="font-khmer text-[10px] font-normal normal-case text-gold-dark">
                            ថ្ងៃ/ខែ/ឆ្នាំ
                          </span>
                        </label>
                        <input
                          id="quick-order-date"
                          type="date"
                          lang="en-GB"
                          required
                          value={weddingDate}
                          onChange={(e) => setWeddingDate(e.target.value)}
                          className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:bg-ivory focus:outline-none transition-colors"
                        />
                        {weddingDate && /^\d{4}-\d{2}-\d{2}$/.test(weddingDate) && (
                          <p className="mt-1 text-[10px] text-gold-dark font-medium tabular-nums">
                            {`${weddingDate.slice(8, 10)}/${weddingDate.slice(5, 7)}/${weddingDate.slice(0, 4)}`}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="quick-order-phone"
                          className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted"
                        >
                          <Phone className="h-3.5 w-3.5 text-gold-dark" />
                          <span className={isKh ? "font-khmer normal-case" : ""}>
                            {isKh ? "ទូរស័ព្ទ / Telegram" : "Phone / Telegram"}
                          </span>
                        </label>
                        <input
                          id="quick-order-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="012 345 678"
                          className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:bg-ivory focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Event Details: Venue, Ceremony/Reception Times & Est. Guests */}
                    <div className="space-y-3 rounded-2xl border border-gold/20 bg-cream/60 p-3.5">
                      <input
                        id="quick-order-venue"
                        type="text"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder={
                          isKh
                            ? "ទីតាំងប្រារព្ធពិធី (ឧ. សណ្ឋាគារ / មជ្ឈមណ្ឌល)"
                            : "Venue name (e.g. Hotel / Banquet hall)"
                        }
                        aria-label="Venue"
                        className="w-full rounded-xl border border-gold/25 bg-ivory px-3.5 py-2 text-xs text-charcoal placeholder:text-muted/60 focus:border-gold focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label
                            htmlFor="quick-order-ceremony-time"
                            className="block text-[10px] font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ម៉ោងសែនព្រេន" : "Ceremony"}
                          </label>
                          <input
                            id="quick-order-ceremony-time"
                            type="time"
                            value={ceremonyTime}
                            onChange={(e) => setCeremonyTime(e.target.value)}
                            className="w-full rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-xs text-charcoal focus:border-gold focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-reception-time"
                            className="block text-[10px] font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ម៉ោងទទួលភ្ញៀវ" : "Reception"}
                          </label>
                          <input
                            id="quick-order-reception-time"
                            type="time"
                            value={receptionTime}
                            onChange={(e) => setReceptionTime(e.target.value)}
                            className="w-full rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-xs text-charcoal focus:border-gold focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-guests"
                            className="block text-[10px] font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ភ្ញៀវប៉ាន់ស្មាន" : "Est. Guests"}
                          </label>
                          <input
                            id="quick-order-guests"
                            type="number"
                            min={10}
                            max={5000}
                            placeholder="300"
                            value={guestCountEstimate}
                            onChange={(e) =>
                              setGuestCountEstimate(e.target.value)
                            }
                            className="w-full rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-xs text-charcoal focus:border-gold focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. Selected Template */}
                    <div>
                      <label
                        htmlFor="quick-order-template"
                        className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted"
                      >
                        <Palette className="h-3.5 w-3.5 text-gold-dark" />
                        <span>Selected Template</span>
                      </label>
                      <select
                        id="quick-order-template"
                        value={selectedTemplate}
                        onChange={(e) => handleTemplateChange(e.target.value)}
                        className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-gold focus:bg-ivory focus:outline-none transition-colors"
                      >
                        {templateOptions.map((opt) => (
                          <option key={opt.title} value={opt.title}>
                            {opt.label}
                          </option>
                        ))}
                        <option value="Decide later with concierge">
                          Decide later with concierge
                        </option>
                      </select>
                    </div>

                    {/* 5. Selected Package */}
                    <div>
                      <label className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
                          <span>Selected Package</span>
                        </span>
                        <span className="normal-case font-normal text-gold-dark">
                          50% deposit: {depositInfo.depositUsd}
                        </span>
                      </label>
                      <div className="space-y-2">
                        {pricingPackages.map((pkg) => {
                          const active =
                            pkg.name_en.toLowerCase() ===
                            selectedPackage.toLowerCase();
                          const allowed = requiredTemplateTier
                            ? isTemplateAllowedForPackage(
                                requiredTemplateTier,
                                pkg.name_en
                              )
                            : true;
                          const priceLabel = formatPackagePrice(
                            pkg.price,
                            pkg.currency
                          );
                          return (
                            <button
                              key={pkg.id}
                              type="button"
                              disabled={!allowed}
                              onClick={() => setSelectedPackage(pkg.name_en)}
                              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${
                                !allowed
                                  ? "border-gold/15 bg-cream/40 text-muted opacity-55 cursor-not-allowed"
                                  : active
                                  ? "border-gold bg-charcoal text-ivory shadow-sm"
                                  : "border-gold/25 bg-cream text-charcoal hover:border-gold/60"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                    active
                                      ? "bg-gold text-charcoal"
                                      : "border border-gold/45"
                                  }`}
                                >
                                  {active && <Check className="h-3 w-3" />}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-semibold">
                                      {pkg.name_en}
                                    </span>
                                    {pkg.is_popular && (
                                      <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                          active
                                            ? "bg-gold/20 text-gold-light"
                                            : "bg-gold/15 text-gold-dark"
                                        }`}
                                      >
                                        Popular
                                      </span>
                                    )}
                                    {!allowed && requiredTemplateTier && (
                                      <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[9px] font-semibold text-stone-700">
                                        {isKh
                                          ? `តម្រូវ ${translateTierLabel(requiredTemplateTier, lang)}+`
                                          : `Requires ${requiredTemplateTier}+`}
                                      </span>
                                    )}
                                  </div>
                                  <p
                                    className={`font-khmer text-[11px] ${
                                      active ? "text-ivory/70" : "text-muted"
                                    }`}
                                  >
                                    {translatePackageKh(pkg.name_en, pkg.name_kh)}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`font-serif text-lg font-semibold ${
                                  active ? "text-gold-light" : "text-charcoal"
                                }`}
                              >
                                {priceLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 6. Special Notes */}
                    <div>
                      <label
                        htmlFor="quick-order-notes"
                        className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted"
                      >
                        <FileText className="h-3.5 w-3.5 text-gold-dark" />
                        <span className={isKh ? "font-khmer normal-case" : ""}>
                          {isKh
                            ? "កំណត់សម្គាល់បន្ថែម (មិនបង្ខំ)"
                            : "Special Notes (Optional)"}
                        </span>
                      </label>
                      <textarea
                        id="quick-order-notes"
                        rows={2}
                        value={specialNotes}
                        onChange={(e) => setSpecialNotes(e.target.value)}
                        placeholder={
                          isKh
                            ? "ចម្រៀងដែលចង់បាន ពណ៌សំណព្វ ឬសំណើពិសេសផ្សេងៗ..."
                            : "Preferred song, custom wording, color requests..."
                        }
                        className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2 text-sm text-charcoal placeholder:text-muted/60 focus:border-gold focus:bg-ivory focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {/* 7. Required Consent Checkbox */}
                    <label className="flex items-start gap-2.5 rounded-xl border border-gold/25 bg-cream/70 p-3 cursor-pointer text-[11px] text-charcoal/85 leading-relaxed">
                      <input
                        type="checkbox"
                        required
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-charcoal"
                      />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh ? (
                          <>
                            ខ្ញុំយល់ព្រមលើ{" "}
                            <a href="/terms" target="_blank" className="text-gold-dark underline font-semibold">
                              លក្ខខណ្ឌសេវាកម្ម
                            </a>{" "}
                            និង{" "}
                            <a href="/privacy" target="_blank" className="text-gold-dark underline font-semibold">
                              គោលការណ៍ឯកជនភាព
                            </a>
                            ។
                          </>
                        ) : (
                          <>
                            I agree to the{" "}
                            <a href="/terms" target="_blank" className="text-gold-dark underline font-semibold">
                              Terms of Service
                            </a>{" "}
                            and{" "}
                            <a href="/privacy" target="_blank" className="text-gold-dark underline font-semibold">
                              Privacy Policy
                            </a>
                            .
                          </>
                        )}
                      </span>
                    </label>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Submit Bar — flex shrink-0 so it never covers fields on short screens */}
            {!confirmedOrder && (
              <div className="shrink-0 border-t border-gold/20 bg-ivory px-5 sm:px-6 py-3.5">
                <button
                  type="submit"
                  form="quick-order-form"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal py-3 px-6 text-sm font-semibold text-ivory shadow-[0_12px_28px_rgba(28,27,26,0.18)] transition-all hover:bg-charcoal-soft disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-gold" />
                      <span>{isKh ? "កំពុងរក្សាទុក..." : "Submitting Order..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-gold" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh
                          ? `បញ្ជាក់ការបញ្ជាទិញ • កក់ ៥០% (${depositInfo.depositUsd})`
                          : `Confirm Order & 50% Deposit (${depositInfo.depositUsd})`}
                      </span>
                    </>
                  )}
                </button>
                <p
                  className={`mt-1.5 text-center text-[10px] text-muted leading-snug ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {isKh
                    ? "បញ្ជូនទម្រង់ដើម្បីកក់លេខកូដបញ្ជាទិញ — បន្ទាប់មកផ្ញើរូបថត និងវិក្កយបត្រតាម Telegram។"
                    : "Submitting logs your order reference first; then send photos & deposit via Telegram."}
                </p>
              </div>
            )}
          </motion.aside>
        </div>
  );
}
