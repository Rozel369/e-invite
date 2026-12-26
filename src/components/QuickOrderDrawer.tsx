"use client";

import { useState, useEffect, useMemo, useRef } from "react";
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
  ArrowLeft,
  ArrowRight,
  Crown,
} from "lucide-react";
import { submitQuickOrderAction } from "@/app/actions/orders";
import { BRAND } from "@/lib/brand";
import { BeforeYouOrderBlock } from "@/components/BeforeYouOrderBlock";
import { ContactTrustRow } from "@/components/ContactTrustRow";
import { computeDepositAmounts } from "@/lib/pricing/deposit";
import {
  getCanonicalTemplateKhName,
  translatePackageKh,
  translateTierLabel,
} from "@/lib/i18n/translations";
import {
  isTemplateAllowedForPackage,
  normalizeTierName,
} from "@/lib/pricing/tiers";
import {
  formatPackagePrice,
  getTemplateCoverUrl,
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
  return "";
}

function formatDepositAmounts(pkg: PricingPackageRow | undefined) {
  if (!pkg) return null;
  return computeDepositAmounts(Number(pkg.price), pkg.currency);
}

/**
 * Strictly validates segmented dd/mm/yyyy fields and returns YYYY-MM-DD or null.
 */
function buildValidatedIsoDate(
  dayStr: string,
  monthStr: string,
  yearStr: string
): { iso: string | null; error?: "incomplete" | "invalid" } {
  const dTrim = dayStr.trim();
  const mTrim = monthStr.trim();
  const yTrim = yearStr.trim();
  if (!dTrim || !mTrim || !yTrim) {
    return { iso: null, error: "incomplete" };
  }
  const d = Number(dTrim);
  const m = Number(mTrim);
  const y = Number(yTrim);
  if (
    !Number.isInteger(d) ||
    !Number.isInteger(m) ||
    !Number.isInteger(y) ||
    yTrim.length !== 4 ||
    m < 1 ||
    m > 12 ||
    d < 1 ||
    d > 31
  ) {
    return { iso: null, error: "invalid" };
  }
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    return { iso: null, error: "invalid" };
  }
  const iso = `${String(y).padStart(4, "0")}-${String(m).padStart(
    2,
    "0"
  )}-${String(d).padStart(2, "0")}`;
  return { iso };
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

  const drawerKey = `${props.initialTemplateTitle ?? "none"}-${
    props.initialPackageName ?? "none"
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
  const hasExplicitSelection = Boolean(
    initialTemplateTitle || initialPackageName
  );
  const [step, setStep] = useState<1 | 2>(
    initialTemplateTitle && initialPackageName ? 2 : 1
  );

  // Never pre-select Angkor Heritage / Premium when opened from generic header CTA
  const [selectedTemplate, setSelectedTemplate] = useState(
    initialTemplateTitle ?? ""
  );
  const [selectedPackage, setSelectedPackage] = useState(() =>
    resolveInitialPackage(pricingPackages, initialPackageName)
  );

  // Never prefill sample couple names
  const [groomName, setGroomName] = useState("");
  const [brideName, setBrideName] = useState("");
  // Segmented dd/mm/yyyy date fields (unambiguous across every browser & locale)
  const [dateDay, setDateDay] = useState("");
  const [dateMonth, setDateMonth] = useState("");
  const [dateYear, setDateYear] = useState("");

  const [phone, setPhone] = useState("");
  const [venue, setVenue] = useState("");
  const [ceremonyTime, setCeremonyTime] = useState("");
  const [receptionTime, setReceptionTime] = useState("");
  const [guestCountEstimate, setGuestCountEstimate] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [specialNotes, setSpecialNotes] = useState("");
  // Honeypot anti-bot field
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const markTouched = (field: string) =>
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderRef: string;
    payload: OrderSummaryPayload;
    telegramNotified: boolean;
  } | null>(null);

  const [khqrCurrency, setKhqrCurrency] = useState<"USD" | "KHR">("USD");
  const [copiedKey, setCopiedKey] = useState<"ref" | "phone" | "summary" | null>(
    null
  );
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [step, confirmedOrder]);

  const orderedTemplates = useMemo(
    () => sortTemplatesDeterministically(templates),
    [templates]
  );

  const activePackageObj = useMemo(
    () =>
      selectedPackage
        ? pricingPackages.find(
            (p) => p.name_en.toLowerCase() === selectedPackage.toLowerCase()
          )
        : undefined,
    [pricingPackages, selectedPackage]
  );

  const depositInfo = useMemo(
    () => formatDepositAmounts(activePackageObj),
    [activePackageObj]
  );

  const selectedTemplateRow = useMemo(
    () =>
      selectedTemplate
        ? orderedTemplates.find(
            (t) =>
              t.title.toLowerCase() === selectedTemplate.toLowerCase() ||
              t.slug.toLowerCase() === selectedTemplate.toLowerCase()
          ) ?? null
        : null,
    [orderedTemplates, selectedTemplate]
  );

  const requiredTemplateTier =
    selectedTemplateRow?.demo_config_json?.tier ?? null;

  const basicDesignsList = useMemo(
    () =>
      orderedTemplates
        .filter((t) => normalizeTierName(t.demo_config_json?.tier) === "Basic")
        .map((t) =>
          isKh
            ? getCanonicalTemplateKhName(t.slug, t.demo_config_json?.khmerName)
            : t.title
        ),
    [orderedTemplates, isKh]
  );

  const twoStepCopyKh =
    "ជំហានទី ១ នៃ ២៖ យើងខ្ញុំកត់ត្រាសំណើរបស់អ្នក។ ជំហានទី ២៖ ផ្ញើរូបថត និងប្រាក់កក់តាម Telegram — អ្នកនឹងឃើញ KHQR និងឈ្មោះគណនីនៅទីនោះមុនពេលបង់ប្រាក់។";
  const twoStepCopyEn =
    "Step 1 of 2: we log your request. Step 2: send photos + deposit on Telegram — you will see the KHQR and account name there before paying.";

  const dateCheck = useMemo(
    () => buildValidatedIsoDate(dateDay, dateMonth, dateYear),
    [dateDay, dateMonth, dateYear]
  );

  // If user switches to a template requiring a higher tier, auto-upgrade package selection
  const handleTemplateChange = (nextTitle: string) => {
    setError(null);
    setSelectedTemplate(nextTitle);
    const tpl = orderedTemplates.find((t) => t.title === nextTitle);
    const reqTier = tpl?.demo_config_json?.tier;
    if (
      reqTier &&
      (!selectedPackage ||
        !isTemplateAllowedForPackage(reqTier, selectedPackage))
    ) {
      const matchingPkg = pricingPackages.find(
        (p) => normalizeTierName(p.name_en) === normalizeTierName(reqTier)
      );
      if (matchingPkg) setSelectedPackage(matchingPkg.name_en);
    }
  };

  const handleContinueToStep2 = () => {
    setError(null);
    if (!selectedTemplate) {
      setError(
        isKh
          ? "សូមជ្រើសរើសម៉ូដធៀបការ ឬជ្រើស 'ពិភាក្សាពេលក្រោយ'។"
          : "Please choose a template (or select 'Decide later with concierge')."
      );
      return;
    }
    if (!selectedPackage) {
      setError(
        isKh
          ? "សូមជ្រើសរើសកញ្ចប់តម្លៃ (Basic, Premium ឬ VIP Custom)។"
          : "Please select a package (Basic, Premium, or VIP Custom)."
      );
      return;
    }
    if (
      requiredTemplateTier &&
      !isTemplateAllowedForPackage(requiredTemplateTier, selectedPackage)
    ) {
      setError(
        isKh
          ? `គំរូ "${selectedTemplate}" តម្រូវឱ្យប្រើកញ្ចប់ ${requiredTemplateTier} ឡើងទៅ។`
          : `"${selectedTemplate}" requires the ${requiredTemplateTier} package or higher.`
      );
      return;
    }
    setError(null);
    setSubmitAttempted(false);
    setTouched({});
    setStep(2);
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
    setSubmitAttempted(true);
    setError(null);

    if (!selectedTemplate || !selectedPackage || !depositInfo) {
      setStep(1);
      setError(
        isKh
          ? "សូមជ្រើសរើសម៉ូដធៀបការ និងកញ្ចប់តម្លៃជាមុន។"
          : "Please choose a template and package first."
      );
      return;
    }
    if (!groomName.trim() || !brideName.trim()) {
      setError(
        isKh
          ? "សូមបញ្ចូលឈ្មោះកូនកំលោះ និងកូនក្រមុំ។"
          : "Please enter both the Groom and Bride names."
      );
      return;
    }
    if (!dateCheck.iso) {
      setError(
        dateCheck.error === "incomplete"
          ? isKh
            ? "សូមបញ្ចូលថ្ងៃ ខែ និងឆ្នាំរៀបការឱ្យគ្រប់គ្រាន់ (ថ្ងៃ / ខែ / ឆ្នាំ)។"
            : "Please enter Day, Month, and Year (dd/mm/yyyy)."
          : isKh
          ? "កាលបរិច្ឆេទមិនត្រឹមត្រូវទេ — សូមពិនិត្យថ្ងៃ / ខែ / ឆ្នាំ ម្តងទៀត។"
          : "Invalid date — please check Day / Month / Year."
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
      weddingDate: dateCheck.iso,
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

      const orderRef = result.orderRef ?? "ORD-ANHCHEUNH";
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

  const displayDeposit = depositInfo
    ? (activePackageObj?.currency || "USD").toUpperCase() === "KHR"
      ? depositInfo.depositKhr
      : depositInfo.depositUsd
    : null;

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="បញ្ជាទិញធៀបការរបស់អ្នក / Order Your Invitation"
    >
      {/* Frosted Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 bg-emerald-dark/65 backdrop-blur-sm"
      />

      {/* Full-Screen Sheet on Mobile, Slide-Over Luxury Drawer on Desktop */}
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex h-[100dvh] w-full sm:max-w-lg flex-col bg-ivory border-l border-gold/30 shadow-[0_24px_80px_rgba(15,46,39,0.34)]"
      >
        {/* Sticky Header */}
        <div className="shrink-0 border-b border-gold/25 bg-ivory/98 px-5 sm:px-6 py-4 backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-khmer text-lg sm:text-xl font-bold text-emerald leading-snug">
                {confirmedOrder
                  ? "ការបញ្ជាទិញត្រូវបានកក់!"
                  : "បញ្ជាទិញធៀបការរបស់អ្នក"}
              </h2>
              <p className="font-serif text-sm text-bronze mt-0.5">
                {confirmedOrder
                  ? "Your Order is Reserved!"
                  : "Order Your Invitation"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Quick Order drawer"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-cream text-emerald hover:bg-cream-dark transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* 2-Step Progress Dots */}
          {!confirmedOrder && (
            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  step === 1
                    ? "bg-emerald text-gold-light"
                    : "bg-emerald/10 text-emerald"
                }`}
              >
                <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gold/25 text-xs">
                  {step > 1 ? <Check className="h-3 w-3" /> : "1"}
                </span>
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "ម៉ូដ & កញ្ចប់" : "Design & Plan"}
                </span>
              </button>
              <span className="h-px w-6 bg-gold/45" />
              <button
                type="button"
                onClick={handleContinueToStep2}
                className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  step === 2
                    ? "bg-emerald text-gold-light"
                    : "bg-cream border border-gold/25 text-muted"
                }`}
              >
                <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gold/20 text-xs">
                  2
                </span>
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh ? "ព័ត៌មាន & បញ្ជាក់" : "Details & Confirm"}
                </span>
              </button>
            </div>
          )}

          {/* Always-visible Sticky Mini Summary throughout Step 1 & Step 2 */}
          {!confirmedOrder && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/30 bg-cream px-3.5 py-2.5 text-xs shadow-xs">
              <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
                <span className={`font-medium ${selectedTemplate ? "text-charcoal" : "text-muted"} ${isKh ? "font-khmer" : ""}`}>
                  {selectedTemplate
                    ? selectedTemplate === "Decide later with concierge"
                      ? isKh
                        ? "ពិភាក្សាពេលក្រោយ"
                        : "Decide later"
                      : isKh && selectedTemplateRow
                      ? getCanonicalTemplateKhName(
                          selectedTemplateRow.slug,
                          selectedTemplateRow.demo_config_json?.khmerName
                        )
                      : selectedTemplate
                    : isKh
                    ? "មិនទាន់ជ្រើសម៉ូដ"
                    : "No template yet"}
                </span>
                <span className="text-gold/80" aria-hidden="true">•</span>
                <span className={`font-semibold ${activePackageObj ? "text-emerald" : "text-muted"} ${isKh ? "font-khmer" : ""}`}>
                  {activePackageObj
                    ? activePackageObj.name_en
                    : isKh
                    ? "មិនទាន់ជ្រើសកញ្ចប់"
                    : "No package yet"}
                </span>
              </div>
              {depositInfo && displayDeposit ? (
                <span className="shrink-0 font-semibold text-bronze tabular-nums whitespace-nowrap">
                  {isKh
                    ? `${depositInfo.fullLabel} • កក់ ៥០%: ${displayDeposit}`
                    : `${depositInfo.fullLabel} (50%: ${displayDeposit})`}
                </span>
              ) : (
                <span className={`shrink-0 text-muted ${isKh ? "font-khmer" : ""}`}>
                  {isKh ? "ជ្រើសរើសខាងក្រោម" : "Select below"}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Drawer Body — scrollbar hidden visually while keeping scroll & keyboard access */}
        <div
          ref={scrollBodyRef}
          className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 sm:px-6 pt-5 pb-8"
          tabIndex={0}
        >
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
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald text-gold-light shadow-xs">
                      <CheckCircle2 className="h-5 w-5 text-gold-light" />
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
                          className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-ivory px-2.5 py-1 text-xs font-mono font-semibold text-bronze hover:bg-gold/10 transition-colors"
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

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-gold/20 pt-4 text-xs">
                    <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                      <dt className="text-xs uppercase tracking-wider text-muted">
                        Template
                      </dt>
                      <dd className="mt-0.5 font-semibold text-charcoal truncate">
                        {confirmedOrder.payload.selectedTemplate}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                      <dt className="text-xs uppercase tracking-wider text-muted">
                        Package
                      </dt>
                      <dd className="mt-0.5 font-semibold text-charcoal truncate">
                        {confirmedOrder.payload.selectedPackage} (
                        {confirmedOrder.payload.packagePriceLabel})
                      </dd>
                    </div>
                    <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                      <dt className="text-xs uppercase tracking-wider text-muted">
                        Wedding Date
                      </dt>
                      <dd className="mt-0.5 font-semibold text-charcoal tabular-nums">
                        {`${confirmedOrder.payload.weddingDate.slice(
                          8,
                          10
                        )}/${confirmedOrder.payload.weddingDate.slice(
                          5,
                          7
                        )}/${confirmedOrder.payload.weddingDate.slice(0, 4)}`}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                      <dt className="text-xs uppercase tracking-wider text-muted">
                        Phone / Telegram
                      </dt>
                      <dd className="mt-0.5 font-semibold text-charcoal truncate">
                        {confirmedOrder.payload.phone}
                      </dd>
                    </div>
                    {confirmedOrder.payload.specialNotes && (
                      <div className="col-span-2 rounded-xl bg-ivory px-3 py-2 border border-gold/15">
                        <dt className="text-xs uppercase tracking-wider text-muted">
                          Special Notes
                        </dt>
                        <dd className="mt-0.5 text-charcoal/90 leading-relaxed">
                          {confirmedOrder.payload.specialNotes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* KHQR Deposit Card */}
                <div className="overflow-hidden rounded-[26px] border border-gold/35 bg-ivory shadow-sm">
                  <div className="bg-[#C8102E] px-5 py-3.5 text-white flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <QrCode className="h-4 w-4" />
                        <span className="text-sm font-bold tracking-[0.2em]">
                          KHQR
                        </span>
                      </div>
                      <p className="font-khmer text-xs text-white/90 mt-0.5">
                        ប្រាក់កក់ ៥០% • 50% Deposit Payment
                      </p>
                    </div>
                    <div className="inline-flex rounded-full bg-white/15 p-0.5 text-xs font-semibold">
                      {(["USD", "KHR"] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setKhqrCurrency(curr)}
                          className={`rounded-full px-3 py-1 transition-all ${
                            khqrCurrency === curr
                              ? "bg-white text-[#C8102E] shadow-xs"
                              : "text-white/90 hover:text-white"
                          }`}
                        >
                          {curr}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      50% Deposit to Begin Design
                    </p>
                    <p className="mt-1 font-serif text-3xl font-semibold text-emerald tabular-nums">
                      {depositInfo
                        ? khqrCurrency === "USD"
                          ? depositInfo.depositUsd
                          : depositInfo.depositKhr
                        : confirmedOrder.payload.depositLabel}
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      Total Package: {confirmedOrder.payload.packagePriceLabel} •
                      Remaining 50% upon approval
                    </p>

                    {siteSettings.khqr_image_url ? (
                      <div className="mx-auto mt-4 max-w-[220px] overflow-hidden rounded-2xl border-2 border-emerald/15 bg-white p-2 shadow-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={siteSettings.khqr_image_url}
                          alt={`${BRAND.name} KHQR Payment Code`}
                          className="w-full h-auto rounded-xl object-contain"
                        />
                      </div>
                    ) : (
                      <div className="mx-auto mt-4 rounded-2xl border border-dashed border-gold/50 bg-cream px-5 py-6 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald/10 text-emerald">
                          <Send className="h-5 w-5" />
                        </div>
                        <p className="mt-3 font-khmer text-sm font-semibold text-charcoal">
                          KHQR ផ្លូវការនឹងផ្ញើជូនតាម Telegram
                        </p>
                        <p className="mt-1 text-xs text-muted leading-relaxed">
                          Official KHQR will be sent via Telegram after you tap
                          the button below so you always receive our verified
                          payment code.
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-gold/25 bg-cream px-3.5 py-2.5 text-left">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted">
                          {BRAND.merchantLabel}
                        </p>
                        <p className="text-xs font-semibold text-charcoal tabular-nums">
                          {siteSettings.contact_phone ? `${siteSettings.contact_phone} • ` : ""}
                          Remark:{" "}
                          <span className="font-mono text-bronze">
                            {confirmedOrder.orderRef}
                          </span>
                        </p>
                      </div>
                      {siteSettings.contact_phone && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(siteSettings.contact_phone, "phone")
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald px-2.5 py-1 text-xs font-semibold text-ivory hover:bg-emerald-soft"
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
                      )}
                    </div>

                    <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                      <ShieldCheck className="h-3.5 w-3.5 text-bronze shrink-0" />
                      <span className={isKh ? "font-khmer" : ""}>
                        {isKh
                          ? "ស្កេនទូទាត់តាម KHQR ហើយផ្ញើវិក្កយបត្រមក Telegram ខាងក្រោម។"
                          : "Scan with any Bakong KHQR-enabled banking app, then send your receipt via Telegram below."}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Primary Telegram CTA */}
                <div className="space-y-2.5 pt-1">
                  <a
                    href={confirmedTelegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light py-3.5 px-6 text-sm font-semibold text-charcoal shadow-[0_14px_30px_rgba(200,163,92,0.35)] transition-transform hover:-translate-y-0.5 hover:brightness-105"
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
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-gold/35 bg-cream py-2.5 px-4 text-xs font-semibold text-charcoal hover:bg-cream-dark transition-colors"
                    >
                      {copiedKey === "summary" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-bronze" />
                          <span>Summary Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-bronze" />
                          <span>Copy Summary</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-emerald/25 py-2.5 px-4 text-xs font-semibold text-emerald hover:bg-cream transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key={`step-${step}`}
                id="quick-order-form"
                noValidate
                initial={{ opacity: 0, x: step === 1 ? -18 : 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: step === 1 ? 18 : -18 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {error && (step === 1 || submitAttempted) && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 leading-relaxed"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                    <span className={isKh ? "font-khmer" : ""}>{error}</span>
                  </div>
                )}

                {/* Honeypot anti-bot field */}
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

                {step === 1 ? (
                  <>
                    {/* Step 1A: Visual Template Selector */}
                    <div>
                      <div className="mb-2.5 flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                          <Palette className="h-4 w-4 text-bronze" />
                          <span className={isKh ? "font-khmer" : ""}>
                            {isKh
                              ? "១. ជ្រើសរើសម៉ូដធៀបការ"
                              : "1. Choose Your Template"}
                          </span>
                        </label>
                        {!hasExplicitSelection && !selectedTemplate && (
                          <span className="text-xs text-bronze font-khmer">
                            {isKh ? "ជ្រើសរើសម៉ូដ" : "Select one"}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {orderedTemplates.map((tpl) => {
                          const active = selectedTemplate === tpl.title;
                          const cover = getTemplateCoverUrl(tpl);
                          const tier = tpl.demo_config_json?.tier ?? "Premium";
                          const khName = getCanonicalTemplateKhName(
                            tpl.slug,
                            tpl.demo_config_json?.khmerName
                          );
                          const bgHex = tpl.demo_config_json?.palette?.bg?.toLowerCase() ?? "";
                          const isDarkTile =
                            tpl.slug === "monochrome-vows" ||
                            tpl.slug === "imperial-champagne" ||
                            tpl.slug === "angkor-heritage" ||
                            bgHex.startsWith("#1") ||
                            bgHex.startsWith("#2");
                          const coupleInitials = (tpl.demo_config_json?.coupleEn ?? "A & B")
                            .split("&")
                            .map((s) => s.trim()[0] ?? "")
                            .filter(Boolean)
                            .join(" & ");
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => handleTemplateChange(tpl.title)}
                              className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all ${
                                active
                                  ? "border-emerald ring-2 ring-emerald/25 bg-emerald text-ivory shadow-sm"
                                  : "border-gold/30 bg-cream hover:border-gold/65 text-charcoal"
                              }`}
                            >
                              <div className="relative h-22 w-full overflow-hidden bg-cream-dark">
                                {cover && (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={cover}
                                    alt={`${tpl.title} (${khName})`}
                                    className="h-full w-full object-cover"
                                  />
                                )}
                                <div
                                  className={`absolute inset-0 ${
                                    isDarkTile
                                      ? "bg-[radial-gradient(circle_at_50%_50%,rgba(226,198,134,0.22)_0%,rgba(20,17,14,0.58)_65%,rgba(15,12,10,0.82)_100%)]"
                                      : "bg-gradient-to-t from-emerald-dark/45 via-transparent to-transparent"
                                  }`}
                                />
                                {/* Monogram / name overlay on dark tiles so Monochrome & Imperial read as luxury designs */}
                                {isDarkTile && (
                                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-2 text-center">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-light/70 bg-emerald-dark/55 font-serif text-[10px] italic text-gold-light shadow-xs">
                                      {coupleInitials || "A & B"}
                                    </span>
                                    <span className="mt-1 font-khmer text-[11px] font-semibold text-ivory drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)] line-clamp-1">
                                      {khName}
                                    </span>
                                  </div>
                                )}
                                <span className="absolute top-1.5 left-1.5 rounded-full bg-emerald/92 px-2 py-0.5 text-[10px] font-semibold text-gold-light border border-gold/30">
                                  {tier}
                                </span>
                                {active && (
                                  <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-charcoal shadow-xs">
                                    <Check className="h-3 w-3" />
                                  </span>
                                )}
                              </div>
                              <div className="p-2.5">
                                <p className={`text-[13px] font-semibold leading-snug line-clamp-1 ${isKh ? "font-khmer" : ""}`}>
                                  {isKh ? khName : tpl.title}
                                </p>
                                <p
                                  className={`text-[11px] mt-0.5 truncate ${
                                    isKh ? "" : "font-khmer"
                                  } ${active ? "text-gold-light" : "text-bronze"}`}
                                >
                                  {isKh ? tpl.title : khName}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleTemplateChange("Decide later with concierge")
                        }
                        className={`mt-2.5 flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all ${
                          selectedTemplate === "Decide later with concierge"
                            ? "border-emerald bg-emerald text-ivory"
                            : "border-dashed border-gold/45 bg-cream/60 text-charcoal/85 hover:border-gold"
                        }`}
                      >
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh
                            ? "មិនទាន់សម្រេចចិត្ត — ពិភាក្សាជាមួយក្រុមការងារតាម Telegram"
                            : "Decide later with concierge on Telegram"}
                        </span>
                        {selectedTemplate === "Decide later with concierge" && (
                          <Check className="h-4 w-4 text-gold-light shrink-0" />
                        )}
                      </button>
                    </div>

                    {/* Step 1B: Visual Package Selector */}
                    <div>
                      <label className="mb-2.5 flex items-center justify-between text-xs font-semibold text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-bronze" />
                          <span className={isKh ? "font-khmer" : ""}>
                            {isKh ? "២. ជ្រើសរើសកញ្ចប់តម្លៃ" : "2. Choose Package"}
                          </span>
                        </span>
                        {depositInfo && displayDeposit && (
                          <span className="text-xs font-medium text-bronze tabular-nums">
                            50% deposit: {displayDeposit}
                          </span>
                        )}
                      </label>
                      <div className="space-y-2.5">
                        {pricingPackages.map((pkg) => {
                          const active =
                            selectedPackage &&
                            pkg.name_en.toLowerCase() ===
                              selectedPackage.toLowerCase();
                          const allowed = requiredTemplateTier
                            ? isTemplateAllowedForPackage(
                                requiredTemplateTier,
                                pkg.name_en
                              )
                            : true;
                          const pkgDeposit = computeDepositAmounts(
                            Number(pkg.price),
                            pkg.currency
                          );
                          const priceLabel = formatPackagePrice(
                            pkg.price,
                            pkg.currency
                          );
                          const isVip = pkg.name_en.toLowerCase().includes("vip");
                          return (
                            <button
                              key={pkg.id}
                              type="button"
                              disabled={!allowed}
                              onClick={() => {
                                setError(null);
                                setSelectedPackage(pkg.name_en);
                              }}
                              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-all ${
                                !allowed
                                  ? "border-gold/15 bg-cream/40 text-muted opacity-55 cursor-not-allowed"
                                  : active
                                  ? "border-gold bg-emerald text-ivory shadow-sm"
                                  : "border-gold/30 bg-cream text-charcoal hover:border-emerald/45"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                                    active
                                      ? "bg-gold text-charcoal"
                                      : "border border-gold/50"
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
                                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                          active
                                            ? "bg-gold/25 text-gold-light"
                                            : "bg-gold/20 text-bronze"
                                        }`}
                                      >
                                        Popular
                                      </span>
                                    )}
                                    {isVip && (
                                      <Crown
                                        className={`h-3.5 w-3.5 ${
                                          active
                                            ? "text-gold-light"
                                            : "text-bronze"
                                        }`}
                                      />
                                    )}
                                    {!allowed && requiredTemplateTier && (
                                      <span className="rounded-full bg-cream-dark px-2 py-0.5 text-xs font-semibold text-charcoal/80">
                                        {isKh
                                          ? `តម្រូវ ${translateTierLabel(
                                              requiredTemplateTier,
                                              lang
                                            )}+`
                                          : `Requires ${requiredTemplateTier}+`}
                                      </span>
                                    )}
                                  </div>
                                  <p
                                    className={`font-khmer text-xs mt-0.5 tabular-nums ${
                                      active ? "text-ivory/85" : "text-muted"
                                    }`}
                                  >
                                    {isKh
                                      ? `${translatePackageKh(pkg.name_en, pkg.name_kh)} • កក់ ៥០%: ${pkgDeposit.depositUsd}`
                                      : `${translatePackageKh(pkg.name_en, pkg.name_kh)} • 50% deposit: ${pkgDeposit.depositUsd}`}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`font-serif text-xl font-semibold tabular-nums ${
                                  active ? "text-gold-light" : "text-emerald"
                                }`}
                              >
                                {priceLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Step 2: Back to Step 1 Link + Package Clarity + Honest 2-Step Banner */}
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setSubmitAttempted(false);
                          setTouched({});
                          setStep(1);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-bronze transition-colors"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? "ប្តូរម៉ូដ ឬកញ្ចប់" : "Change template or package"}
                        </span>
                      </button>

                      {selectedTemplateRow && requiredTemplateTier && (
                        <p
                          className={`rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-xs text-charcoal leading-relaxed ${
                            isKh ? "font-khmer" : ""
                          }`}
                        >
                          {isKh ? (
                            <>
                              ម៉ូដនេះស្ថិតក្នុងកញ្ចប់{" "}
                              <strong className="font-semibold text-emerald">
                                {requiredTemplateTier}
                              </strong>
                              ។
                              {basicDesignsList.length > 0 && (
                                <>
                                  {" "}
                                  ម៉ូដកញ្ចប់ Basic៖{" "}
                                  {basicDesignsList.join(", ")}។
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              This design is in the{" "}
                              <strong className="font-semibold text-emerald">
                                {requiredTemplateTier}
                              </strong>{" "}
                              package.
                              {basicDesignsList.length > 0 && (
                                <>
                                  {" "}
                                  Basic designs: {basicDesignsList.join(", ")}.
                                </>
                              )}
                            </>
                          )}
                        </p>
                      )}

                      <div className="rounded-xl border border-emerald/20 bg-emerald/5 px-3.5 py-2.5 text-xs text-charcoal leading-relaxed">
                        <p className={isKh ? "font-khmer" : ""}>
                          {isKh ? twoStepCopyKh : twoStepCopyEn}
                        </p>
                        {isKh && (
                          <p className="mt-1 text-[11px] text-muted leading-snug">
                            {twoStepCopyEn}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Groom & Bride Names */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-charcoal flex items-center gap-1.5">
                          <Heart className="h-3.5 w-3.5 text-bronze" />
                          <span className={isKh ? "font-khmer" : ""}>
                            {isKh
                              ? "ឈ្មោះកូនកំលោះ & កូនក្រមុំ"
                              : "Groom & Bride Names"}
                          </span>
                        </label>
                        {(groomName.trim() || brideName.trim()) && (
                          <span className="text-xs font-serif italic text-bronze">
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
                          onBlur={() => markTouched("groomName")}
                          placeholder={
                            isKh
                              ? "កូនកំលោះ (ឧទាហរណ៍៖ សុវណ្ណ)"
                              : "Groom (e.g. Sovann)"
                          }
                          aria-label="Groom Name"
                          className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none transition-colors"
                        />
                        <input
                          type="text"
                          required
                          value={brideName}
                          onChange={(e) => setBrideName(e.target.value)}
                          onBlur={() => markTouched("brideName")}
                          placeholder={
                            isKh
                              ? "កូនក្រមុំ (ឧទាហរណ៍៖ បុប្ផា)"
                              : "Bride (e.g. Bopha)"
                          }
                          aria-label="Bride Name"
                          className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Segmented dd/mm/yyyy Date Input (3 clear fields) */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-bronze" />
                          <span className={isKh ? "font-khmer" : ""}>
                            {isKh ? "ថ្ងៃរៀបការ" : "Wedding Date"}
                          </span>
                        </span>
                        <span className="font-khmer text-xs font-normal text-bronze">
                          ថ្ងៃ / ខែ / ឆ្នាំ (dd/mm/yyyy)
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label
                            htmlFor="quick-order-day"
                            className="block text-xs text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ថ្ងៃ (DD)" : "Day (DD)"}
                          </label>
                          <input
                            id="quick-order-day"
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            required
                            value={dateDay}
                            onChange={(e) =>
                              setDateDay(e.target.value.replace(/\D/g, ""))
                            }
                            onBlur={() => markTouched("dateDay")}
                            placeholder="ឧ. 14"
                            className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm text-center tabular-nums text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-month"
                            className="block text-xs text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ខែ (MM)" : "Month (MM)"}
                          </label>
                          <input
                            id="quick-order-month"
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            required
                            value={dateMonth}
                            onChange={(e) =>
                              setDateMonth(e.target.value.replace(/\D/g, ""))
                            }
                            onBlur={() => markTouched("dateMonth")}
                            placeholder="ឧ. 02"
                            className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm text-center tabular-nums text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-year"
                            className="block text-xs text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ឆ្នាំ (YYYY)" : "Year (YYYY)"}
                          </label>
                          <input
                            id="quick-order-year"
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            required
                            value={dateYear}
                            onChange={(e) =>
                              setDateYear(e.target.value.replace(/\D/g, ""))
                            }
                            onBlur={() => markTouched("dateYear")}
                            placeholder="ឧ. 2027"
                            className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3 py-2 text-sm text-center tabular-nums text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none"
                          />
                        </div>
                      </div>
                      {(submitAttempted ||
                        (touched.dateDay && touched.dateMonth && touched.dateYear)) &&
                        dateCheck.error === "invalid" &&
                        dateDay &&
                        dateMonth &&
                        dateYear.length === 4 && (
                          <p className="mt-1 text-xs text-red-700 font-khmer">
                            {isKh
                              ? "កាលបរិច្ឆេទមិនត្រឹមត្រូវទេ។"
                              : "Please enter a valid calendar date."}
                          </p>
                        )}
                    </div>

                    {/* Phone / Telegram */}
                    <div>
                      <label
                        htmlFor="quick-order-phone"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-charcoal"
                      >
                        <Phone className="h-3.5 w-3.5 text-bronze" />
                        <span className={isKh ? "font-khmer" : ""}>
                          {isKh ? "ទូរស័ព្ទ / Telegram" : "Phone / Telegram"}
                        </span>
                      </label>
                      <input
                        id="quick-order-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={
                          isKh
                            ? "ឧទាហរណ៍៖ 012 345 678"
                            : "e.g. 012 345 678"
                        }
                        className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Optional Event Details */}
                    <div className="space-y-3 rounded-2xl border border-gold/20 bg-cream/60 p-3.5">
                      <input
                        id="quick-order-venue"
                        type="text"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder={
                          isKh
                            ? "ទីតាំងប្រារព្ធពិធី (ឧទាហរណ៍៖ សណ្ឋាគារ / មជ្ឈមណ្ឌល)"
                            : "Venue name (e.g. Hotel / Banquet hall)"
                        }
                        aria-label="Venue"
                        className="w-full min-h-[42px] rounded-xl border border-gold/25 bg-ivory px-3.5 py-2 text-xs sm:text-sm text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:outline-none"
                      />
                      <div className="grid grid-cols-3 gap-2.5">
                        <div>
                          <label
                            htmlFor="quick-order-ceremony-time"
                            className="block text-xs font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ម៉ោងសែនព្រេន" : "Ceremony"}
                          </label>
                          <input
                            id="quick-order-ceremony-time"
                            type="time"
                            value={ceremonyTime}
                            onChange={(e) => setCeremonyTime(e.target.value)}
                            className="w-full min-h-[40px] rounded-lg border border-gold/25 bg-ivory px-2 py-1.5 text-xs text-charcoal focus:border-emerald focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-reception-time"
                            className="block text-xs font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ម៉ោងទទួលភ្ញៀវ" : "Reception"}
                          </label>
                          <input
                            id="quick-order-reception-time"
                            type="time"
                            value={receptionTime}
                            onChange={(e) => setReceptionTime(e.target.value)}
                            className="w-full min-h-[40px] rounded-lg border border-gold/25 bg-ivory px-2 py-1.5 text-xs text-charcoal focus:border-emerald focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="quick-order-guests"
                            className="block text-xs font-medium text-muted mb-1 font-khmer"
                          >
                            {isKh ? "ភ្ញៀវប៉ាន់ស្មាន" : "Est. Guests"}
                          </label>
                          <input
                            id="quick-order-guests"
                            type="number"
                            min={10}
                            max={5000}
                            placeholder={isKh ? "ឧ. 300" : "e.g. 300"}
                            value={guestCountEstimate}
                            onChange={(e) =>
                              setGuestCountEstimate(e.target.value)
                            }
                            className="w-full min-h-[40px] rounded-lg border border-gold/25 bg-ivory px-2.5 py-1.5 text-xs text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Special Notes */}
                    <div>
                      <label
                        htmlFor="quick-order-notes"
                        className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-charcoal"
                      >
                        <FileText className="h-3.5 w-3.5 text-bronze" />
                        <span className={isKh ? "font-khmer" : ""}>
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
                            ? "ឧទាហរណ៍៖ ចម្រៀងដែលចង់បាន ពណ៌សំណព្វ ឬសំណើពិសេស..."
                            : "e.g. Preferred song, custom wording, color requests..."
                        }
                        className="w-full rounded-xl border border-gold/30 bg-cream px-3.5 py-2 text-sm text-charcoal placeholder:text-muted-soft/75 focus:border-emerald focus:bg-ivory focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {/* Compact Before You Order Terms */}
                    <BeforeYouOrderBlock lang={lang} compact />

                    {/* Required Consent Checkbox — visible links to Terms, Privacy & Refund Policy */}
                    <label className="flex items-start gap-3 rounded-xl border border-gold/30 bg-cream/80 p-3.5 cursor-pointer text-xs text-charcoal/90 leading-relaxed">
                      <input
                        type="checkbox"
                        required
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-emerald"
                      />
                      <span className={isKh ? "font-khmer leading-[1.7]" : ""}>
                        {isKh ? (
                          <>
                            ខ្ញុំយល់ព្រមលើ{" "}
                            <a
                              href="/terms"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              លក្ខខណ្ឌសេវាកម្ម
                            </a>
                            ,{" "}
                            <a
                              href="/privacy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              គោលការណ៍ឯកជនភាព
                            </a>{" "}
                            និង{" "}
                            <a
                              href="/refund"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              គោលការណ៍បង្វិលប្រាក់
                            </a>
                            ។
                          </>
                        ) : (
                          <>
                            I agree to the{" "}
                            <a
                              href="/terms"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              Terms of Service
                            </a>
                            ,{" "}
                            <a
                              href="/privacy"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              Privacy Policy
                            </a>
                            , and{" "}
                            <a
                              href="/refund"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-bronze underline font-semibold"
                            >
                              Refund Policy
                            </a>
                            .
                          </>
                        )}
                      </span>
                    </label>

                    {/* Contact Trust Row — shows only owner-populated channels */}
                    <div className="pt-1">
                      <p
                        className={`text-xs font-semibold text-muted mb-2 ${
                          isKh ? "font-khmer" : ""
                        }`}
                      >
                        {isKh
                          ? "មានសំណួរមុនបញ្ជាទិញ?"
                          : "Questions before ordering?"}
                      </p>
                      <ContactTrustRow
                        siteSettings={siteSettings}
                        lang={lang}
                        tone="light"
                      />
                    </div>
                  </>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Sticky Footer Bar — flex shrink-0 with generous padding so subline is never clipped */}
        {!confirmedOrder && (
          <div className="shrink-0 border-t border-gold/25 bg-ivory px-5 sm:px-6 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {step === 1 ? (
              <button
                key="drawer-step1-continue"
                type="button"
                onClick={handleContinueToStep2}
                className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-emerald py-3 px-6 text-sm font-semibold text-ivory shadow-[0_12px_26px_rgba(21,63,53,0.22)] transition-all hover:bg-emerald-soft"
              >
                <span className={isKh ? "font-khmer" : ""}>
                  {isKh
                    ? "បន្តទៅបំពេញព័ត៌មាន"
                    : "Continue to Details"}
                </span>
                <ArrowRight className="h-4 w-4 text-gold-light" />
              </button>
            ) : (
              <button
                key="drawer-step2-submit"
                type="submit"
                form="quick-order-form"
                disabled={submitting}
                className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-emerald py-3 px-4 text-xs sm:text-sm font-semibold text-ivory text-center leading-snug shadow-[0_12px_26px_rgba(21,63,53,0.22)] transition-all hover:bg-emerald-soft disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gold-light" />
                    <span>
                      {isKh ? "កំពុងរក្សាទុក..." : "Sending Order Request..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 shrink-0 text-gold-light" />
                    <span className={isKh ? "font-khmer" : ""}>
                      {isKh
                        ? `ផ្ញើសំណើបញ្ជាទិញ — កក់ ៥០% (${
                            displayDeposit ?? ""
                          }) តាម Telegram`
                        : `Send Order Request — 50% Deposit (${
                            displayDeposit ?? ""
                          }) via Telegram`}
                    </span>
                  </>
                )}
              </button>
            )}
            <p
              className={`mt-2 text-center text-xs text-muted leading-snug ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {step === 1
                ? isKh
                  ? "ជំហានទី ១ នៃ ២៖ ជ្រើសរើសម៉ូដ និងកញ្ចប់ — បន្ទាប់មកបំពេញព័ត៌មានគូស្វាមីភរិយា។"
                  : "Step 1 of 2: choose your design & package, then enter your wedding details."
                : isKh
                ? twoStepCopyKh
                : twoStepCopyEn}
            </p>
          </div>
        )}
      </motion.aside>
    </div>
  );
}
