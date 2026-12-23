import type { FeeSchedule, Listing, ProfitAssumptions, ProfitResult } from "./types";

function known(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function defaultAssumptions(listing: Listing, fees: FeeSchedule | null): ProfitAssumptions {
  const purchase =
    listing.currentBid ?? listing.askingPrice ?? listing.buyNow ?? 0;
  return {
    purchasePrice: purchase,
    buyerPremiumRate: fees ? fees.buyerPremiumRate : null,
    lotFee: fees ? fees.lotFee : null,
    internetFee: fees ? fees.internetFee : null,
    adminFee: fees ? fees.adminFee : null,
    vatApplicable: fees ? fees.vatOnFees : null,
    vatRate: fees?.vatOnFees ? 0.2 : null,
    transport: 180,
    collection: 75,
    storage: listing.sourceKind === "auction" ? 40 : 0,
    parts: listing.repair.items.reduce((sum, item) => sum + item.parts, 0),
    labour: listing.repair.items.reduce((sum, item) => sum + item.labour, 0),
    bodywork: 0,
    paint: listing.repair.items.reduce((sum, item) => sum + item.paint, 0),
    mot: listing.motExpiry ? 0 : 55,
    valeting: 120,
    insurance: 45,
    other: 0,
    expectedResale: listing.marketValue,
    operatingCosts: null,
    taxRate: null,
    targetProfit: 1500,
    contingency: 250,
  };
}

export function mergeAssumptions(
  base: ProfitAssumptions,
  override?: Partial<ProfitAssumptions>,
): ProfitAssumptions {
  return { ...base, ...override };
}

export function calculateProfit(input: ProfitAssumptions): ProfitResult {
  const missing: string[] = [];
  const formulas = [
    "Buyer premium = purchase price × buyer premium rate, only when a rate is supplied.",
    "VAT on fees = (buyer premium + lot fee + internet fee + admin) × VAT rate, only when VAT applicability and rate are supplied.",
    "Total acquisition = purchase + premium + VAT on fees + lot + internet + admin + transport + collection + storage + parts + labour + bodywork + paint + MOT + valeting + insurance + other.",
    "Gross profit = expected resale − total acquisition.",
    "Margin = gross profit ÷ expected resale.",
    "ROI = gross profit ÷ total acquisition.",
    "Break-even resale = total acquisition.",
    "Net profit = gross profit − operating costs − tax on positive gross profit, only when those assumptions are supplied.",
    "Maximum recommended bid solves for the highest purchase price that still leaves target profit and contingency after known percentage and fixed costs.",
  ];

  const purchase = input.purchasePrice;
  let buyerPremium: number | null = null;
  if (known(input.buyerPremiumRate)) {
    buyerPremium = round2(purchase * input.buyerPremiumRate);
  } else {
    missing.push("Buyer premium rate");
  }

  const feeBase =
    (buyerPremium ?? 0) +
    (input.lotFee ?? 0) +
    (input.internetFee ?? 0) +
    (input.adminFee ?? 0);

  let vatOnFees: number | null = null;
  if (input.vatApplicable === true) {
    if (known(input.vatRate)) vatOnFees = round2(feeBase * input.vatRate);
    else missing.push("VAT rate");
  } else if (input.vatApplicable === null) {
    missing.push("VAT applicability");
  } else {
    vatOnFees = 0;
  }

  const named: [string, number | null][] = [
    ["Lot fee", input.lotFee],
    ["Internet fee", input.internetFee],
    ["Admin", input.adminFee],
    ["Transport", input.transport],
    ["Collection", input.collection],
    ["Storage", input.storage],
    ["Parts", input.parts],
    ["Labour", input.labour],
    ["Bodywork", input.bodywork],
    ["Paint", input.paint],
    ["MOT", input.mot],
    ["Valeting", input.valeting],
    ["Insurance", input.insurance],
    ["Other", input.other],
  ];

  const knownCosts: { label: string; amount: number }[] = [];
  for (const [label, amount] of named) {
    if (known(amount)) knownCosts.push({ label, amount });
    else missing.push(label);
  }

  if (!known(input.expectedResale)) missing.push("Expected resale");
  if (!known(input.targetProfit)) missing.push("Target profit");
  if (!known(input.contingency)) missing.push("Contingency");

  const costsComplete =
    known(buyerPremium) &&
    vatOnFees !== null &&
    named.every(([, amount]) => known(amount));

  const fixedCosts =
    (input.lotFee ?? 0) +
    (input.internetFee ?? 0) +
    (input.adminFee ?? 0) +
    (input.transport ?? 0) +
    (input.collection ?? 0) +
    (input.storage ?? 0) +
    (input.parts ?? 0) +
    (input.labour ?? 0) +
    (input.bodywork ?? 0) +
    (input.paint ?? 0) +
    (input.mot ?? 0) +
    (input.valeting ?? 0) +
    (input.insurance ?? 0) +
    (input.other ?? 0);

  const totalAcquisition = costsComplete
    ? round2(purchase + (buyerPremium ?? 0) + (vatOnFees ?? 0) + fixedCosts)
    : null;

  const expectedResale = known(input.expectedResale) ? input.expectedResale : null;
  const grossProfit =
    totalAcquisition !== null && expectedResale !== null
      ? round2(expectedResale - totalAcquisition)
      : null;
  const margin =
    grossProfit !== null && expectedResale ? round4(grossProfit / expectedResale) : null;
  const roi =
    grossProfit !== null && totalAcquisition ? round4(grossProfit / totalAcquisition) : null;
  const breakEven = totalAcquisition;

  let netProfit: number | null = null;
  if (grossProfit !== null && known(input.operatingCosts) && known(input.taxRate)) {
    const taxable = Math.max(grossProfit - input.operatingCosts, 0);
    netProfit = round2(grossProfit - input.operatingCosts - taxable * input.taxRate);
  } else {
    if (!known(input.operatingCosts)) missing.push("Operating costs");
    if (!known(input.taxRate)) missing.push("Tax rate");
  }

  let maxRecommendedBid: number | null = null;
  if (
    expectedResale !== null &&
    known(input.targetProfit) &&
    known(input.contingency) &&
    known(input.buyerPremiumRate) &&
    input.vatApplicable !== null &&
    (input.vatApplicable === false || known(input.vatRate)) &&
    named.every(([, amount]) => known(amount))
  ) {
    const maxAcquisition = expectedResale - input.targetProfit - input.contingency;
    const vatRate = input.vatApplicable ? (input.vatRate ?? 0) : 0;
    const premiumRate = input.buyerPremiumRate;
    // purchase + purchase*premium + vat*(purchase*premium + lot + internet + admin) + fixed = maxAcquisition
    const feeFixed = (input.lotFee ?? 0) + (input.internetFee ?? 0) + (input.adminFee ?? 0);
    const vatOnFixedFees = vatRate * feeFixed;
    const numerator = maxAcquisition - fixedCosts - vatOnFixedFees;
    const denominator = 1 + premiumRate + vatRate * premiumRate;
    maxRecommendedBid = round2(Math.max(0, numerator / denominator));
  }

  return {
    purchasePrice: purchase,
    buyerPremium,
    vatOnFees,
    knownCosts,
    missingAssumptions: [...new Set(missing)],
    totalAcquisition,
    expectedResale,
    grossProfit,
    netProfit,
    margin,
    roi,
    breakEven,
    maxRecommendedBid,
    formulas,
  };
}

export function scenarioResale(base: number, kind: "cautious" | "expected" | "strong"): number {
  if (kind === "cautious") return round2(base * 0.92);
  if (kind === "strong") return round2(base * 1.08);
  return base;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}
