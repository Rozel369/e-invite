"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import {
  BRAND_ORDER_TERMS,
  TERMS_UNCONFIRMED_EN,
  TERMS_UNCONFIRMED_KH,
} from "@/lib/brand";
import type { SiteLang } from "@/lib/i18n/translations";

interface BeforeYouOrderBlockProps {
  lang?: SiteLang;
  compact?: boolean;
  showPolicyLinks?: boolean;
}

export function BeforeYouOrderBlock({
  lang = "kh",
  compact = false,
  showPolicyLinks = false,
}: BeforeYouOrderBlockProps) {
  const isKh = lang === "kh";

  const rows = [
    {
      id: "revisions",
      labelKh: "ការកែសម្រួលដែលរួមបញ្ចូល",
      labelEn: "Revisions included",
      valueKh: BRAND_ORDER_TERMS.revisionsIncludedKh,
      valueEn: BRAND_ORDER_TERMS.revisionsIncludedEn,
    },
    {
      id: "renewal",
      labelKh: "ការបន្តសុពលភាពក្រោយផុតកំណត់",
      labelEn: "Renewal after hosting",
      valueKh: BRAND_ORDER_TERMS.renewalAfterHostingKh,
      valueEn: BRAND_ORDER_TERMS.renewalAfterHostingEn,
    },
    {
      id: "edits",
      labelKh: "ការកែប្រែក្រោយពេលអនុម័ត",
      labelEn: "Post-approval edits",
      valueKh: BRAND_ORDER_TERMS.postApprovalEditsKh,
      valueEn: BRAND_ORDER_TERMS.postApprovalEditsEn,
    },
    {
      id: "domain",
      labelKh: "ដែនផ្ទាល់ខ្លួន (.com) VIP",
      labelEn: "VIP domain",
      valueKh: BRAND_ORDER_TERMS.vipDomainKh,
      valueEn: BRAND_ORDER_TERMS.vipDomainEn,
    },
  ];

  return (
    <div
      className={`rounded-2xl border border-gold/30 bg-cream/85 ${
        compact ? "p-3.5" : "p-5 sm:p-6 rounded-3xl"
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <ShieldCheck
          className={`text-bronze shrink-0 ${compact ? "h-4 w-4" : "h-5 w-5"}`}
        />
        <h3
          className={`font-semibold text-emerald ${
            compact ? "text-xs sm:text-[13px]" : "text-sm sm:text-base"
          } ${isKh ? "font-khmer" : ""}`}
        >
          {isKh ? "មុនពេលបញ្ជាទិញ / Before you order" : "Before you order"}
        </h3>
      </div>

      <dl
        className={`grid gap-2.5 ${
          compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        }`}
      >
        {rows.map((row) => {
          const hasOwnerValue = Boolean(row.valueKh || row.valueEn);
          const primaryValue = isKh
            ? row.valueKh || TERMS_UNCONFIRMED_KH
            : row.valueEn || TERMS_UNCONFIRMED_EN;
          const secondaryValue = isKh
            ? row.valueEn || TERMS_UNCONFIRMED_EN
            : row.valueKh || TERMS_UNCONFIRMED_KH;

          return (
            <div
              key={row.id}
              className={`rounded-xl border border-gold/20 bg-ivory/90 ${
                compact
                  ? "px-3 py-2 flex flex-col gap-0.5"
                  : "px-3.5 py-3 flex flex-col gap-1"
              }`}
            >
              <dt
                className={`text-xs font-semibold text-charcoal ${
                  isKh ? "font-khmer leading-snug" : ""
                }`}
              >
                {isKh ? row.labelKh : row.labelEn}
                {isKh && (
                  <span className="font-sans font-normal text-bronze ml-1.5">
                    / {row.labelEn}
                  </span>
                )}
              </dt>
              <dd
                className={`text-xs leading-relaxed ${
                  hasOwnerValue ? "text-emerald font-medium" : "text-muted"
                } ${isKh ? "font-khmer" : ""}`}
              >
                {primaryValue}
                {isKh && secondaryValue && !hasOwnerValue && (
                  <span className="block font-sans text-[11px] text-muted mt-0.5 leading-snug">
                    {secondaryValue}
                  </span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {showPolicyLinks && (
        <div
          className={`mt-3 pt-2.5 border-t border-gold/20 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted ${
            isKh ? "font-khmer" : ""
          }`}
        >
          <Link
            href="/refund"
            className="font-semibold text-bronze underline underline-offset-2 hover:text-emerald transition-colors"
          >
            {isKh
              ? "គោលការណ៍បង្វិលប្រាក់ / Refund Policy"
              : "Refund Policy"}
          </Link>
          <Link
            href="/terms"
            className="font-semibold text-bronze underline underline-offset-2 hover:text-emerald transition-colors"
          >
            {isKh ? "លក្ខខណ្ឌសេវាកម្ម / Terms" : "Terms of Service"}
          </Link>
          <Link
            href="/privacy"
            className="font-semibold text-bronze underline underline-offset-2 hover:text-emerald transition-colors"
          >
            {isKh ? "គោលការណ៍ឯកជនភាព / Privacy" : "Privacy Policy"}
          </Link>
        </div>
      )}
    </div>
  );
}
