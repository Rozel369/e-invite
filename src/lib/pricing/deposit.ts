export const KHR_PER_USD = 4100;

export interface DepositBreakdown {
  fullLabel: string;
  depositUsd: string;
  depositKhr: string;
  depositSummary: string;
}

export function formatCurrencyAmount(price: number, currency: string): string {
  const code = (currency || "USD").toUpperCase();
  if (code === "USD") return `$${Number(price).toLocaleString("en-US")}`;
  if (code === "KHR") return `${Number(price).toLocaleString("en-US")} ៛`;
  return `${Number(price).toLocaleString("en-US")} ${code}`;
}

export function computeDepositAmounts(
  price: number,
  currency: string
): DepositBreakdown {
  const numericPrice = Number(price);
  const fullLabel = formatCurrencyAmount(numericPrice, currency);
  const half = numericPrice / 2;
  const code = (currency || "USD").toUpperCase();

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
