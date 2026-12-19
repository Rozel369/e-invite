export type TierName = "Basic" | "Premium" | "VIP Custom";

export const TIER_RANK: Record<TierName, number> = {
  Basic: 1,
  Premium: 2,
  "VIP Custom": 3,
};

export interface TierPolicy {
  tier: TierName;
  hostingMonths: number;
  hostingLabelEn: string;
  hostingLabelKh: string;
  includesKhqr: boolean;
  includesMusic: boolean;
  includesPersonalizedGuestUrl: boolean;
  includesCustomDomain: boolean;
  templateAccessEn: string;
  templateAccessKh: string;
}

export const TIER_POLICIES: Record<TierName, TierPolicy> = {
  Basic: {
    tier: "Basic",
    hostingMonths: 6,
    hostingLabelEn: "6 months after wedding",
    hostingLabelKh: "រក្សាទុក ៦ ខែក្រោយថ្ងៃរៀបការ",
    includesKhqr: false,
    includesMusic: false,
    includesPersonalizedGuestUrl: false,
    includesCustomDomain: false,
    templateAccessEn: "Basic templates only",
    templateAccessKh: "គំរូកញ្ចប់ស្តង់ដារប៉ុណ្ណោះ",
  },
  Premium: {
    tier: "Premium",
    hostingMonths: 12,
    hostingLabelEn: "12 months after wedding",
    hostingLabelKh: "រក្សាទុក ១២ ខែក្រោយថ្ងៃរៀបការ",
    includesKhqr: true,
    includesMusic: true,
    includesPersonalizedGuestUrl: true,
    includesCustomDomain: false,
    templateAccessEn: "Basic & Premium templates",
    templateAccessKh: "គំរូស្តង់ដារ និងប្រណីត (មិនរួម VIP)",
  },
  "VIP Custom": {
    tier: "VIP Custom",
    hostingMonths: 12,
    hostingLabelEn: "12 months after wedding",
    hostingLabelKh: "រក្សាទុក ១២ ខែក្រោយថ្ងៃរៀបការ",
    includesKhqr: true,
    includesMusic: true,
    includesPersonalizedGuestUrl: true,
    includesCustomDomain: true,
    templateAccessEn: "All templates (Basic, Premium & VIP Custom)",
    templateAccessKh: "គំរូទាំងអស់ រួមទាំងការរចនាផ្ទាល់ខ្លួន VIP",
  },
};

export function normalizeTierName(raw?: string | null): TierName {
  const lower = (raw ?? "").trim().toLowerCase();
  if (lower.includes("vip")) return "VIP Custom";
  if (lower.includes("basic") || lower.includes("standard")) return "Basic";
  return "Premium";
}

/**
 * Returns true if a customer buying `packageTier` is allowed to order a
 * template that requires `templateTier`.
 * - Basic (1): Basic templates only
 * - Premium (2): Basic & Premium templates (VIP Custom templates require VIP Custom!)
 * - VIP Custom (3): All templates
 */
export function isTemplateAllowedForPackage(
  templateTier: string | null | undefined,
  packageTier: string | null | undefined
): boolean {
  const tplRank = TIER_RANK[normalizeTierName(templateTier)];
  const pkgRank = TIER_RANK[normalizeTierName(packageTier)];
  return pkgRank >= tplRank;
}

export function getTierPolicy(raw?: string | null): TierPolicy {
  return TIER_POLICIES[normalizeTierName(raw)];
}
