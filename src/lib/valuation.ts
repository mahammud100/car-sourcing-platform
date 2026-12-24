import type { Comparable, Listing } from "./types";

export interface ValuationSummary {
  lowest: number;
  average: number;
  median: number;
  highest: number;
  resaleLow: number;
  resaleHigh: number;
  confidence: number;
  count: number;
  comparables: Comparable[];
  note: string;
}

export function summariseValuation(listing: Listing): ValuationSummary {
  const prices = listing.comparables.map((item) => item.price).sort((a, b) => a - b);
  const count = prices.length;
  const lowest = prices[0] ?? listing.marketValue;
  const highest = prices[count - 1] ?? listing.marketValue;
  const average = count ? prices.reduce((sum, price) => sum + price, 0) / count : listing.marketValue;
  const median = count
    ? count % 2
      ? prices[Math.floor(count / 2)]!
      : (prices[count / 2 - 1]! + prices[count / 2]!) / 2
    : listing.marketValue;
  const spread = highest - lowest;
  const confidence = Math.max(0.35, Math.min(0.86, 0.8 - spread / Math.max(average, 1) / 2));
  return {
    lowest,
    average: Math.round(average),
    median: Math.round(median),
    highest,
    resaleLow: Math.round(median * 0.94),
    resaleHigh: Math.round(median * 1.05),
    confidence,
    count,
    comparables: listing.comparables,
    note: "Demo valuation from seeded comparable adverts. This is not a live market valuation.",
  };
}
