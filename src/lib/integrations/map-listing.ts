import type { Fuel, Listing, SellerType, Transmission } from "../types";

export function blankLiveListing(partial: Partial<Listing> & Pick<Listing, "id" | "sourceId" | "sourceName" | "sourceKind" | "originalUrl" | "make" | "model">): Listing {
  const now = new Date().toISOString();
  return {
    id: partial.id,
    sourceId: partial.sourceId,
    sourceName: partial.sourceName,
    sourceKind: partial.sourceKind,
    origin: "authorised",
    originLabel: partial.originLabel ?? `${partial.sourceName} · live authorised listing`,
    originalUrl: partial.originalUrl,
    registration: partial.registration ?? "Unavailable",
    vin: partial.vin ?? null,
    make: partial.make,
    model: partial.model,
    derivative: partial.derivative ?? partial.model,
    year: partial.year ?? 0,
    mileage: partial.mileage ?? 0,
    engineSize: partial.engineSize ?? 0,
    engineLabel: partial.engineLabel ?? "Unavailable",
    transmission: partial.transmission ?? "Automatic",
    fuel: partial.fuel ?? "Petrol",
    bodyType: partial.bodyType ?? "Saloon",
    colour: partial.colour ?? "Unavailable",
    location: partial.location ?? "UK",
    region: partial.region ?? "UK",
    lat: partial.lat ?? 54.5,
    lng: partial.lng ?? -2.5,
    category: partial.category ?? "unknown",
    mechanicalFaults: partial.mechanicalFaults ?? false,
    accidentDamage: partial.accidentDamage ?? false,
    sellerType: partial.sellerType ?? "dealer",
    sellerName: partial.sellerName ?? null,
    auctionStatus: partial.auctionStatus ?? (partial.sourceKind === "auction" ? "live" : "classified"),
    currentBid: partial.currentBid ?? null,
    buyNow: partial.buyNow ?? null,
    askingPrice: partial.askingPrice ?? null,
    closesInHours: partial.closesInHours ?? null,
    damageSummary: partial.damageSummary ?? "Condition details were not supplied by the source.",
    description: partial.description ?? "No description was supplied by the source.",
    photos: partial.photos?.length ? partial.photos : ["/vehicles/hatch.jpg"],
    motExpiry: partial.motExpiry ?? null,
    taxStatus: partial.taxStatus ?? "Unavailable",
    motHistory: partial.motHistory ?? [],
    mileageHistory: partial.mileageHistory ?? [],
    writeOff: partial.writeOff ?? { recorded: false, category: "unknown", kind: "unavailable", detail: "Write-off status is unavailable until a licensed history check is run." },
    financeCheck: { status: "unavailable", reason: "Licensed finance check required." },
    stolenCheck: { status: "unavailable", reason: "Licensed stolen check required." },
    recalls: partial.recalls ?? { status: "unavailable", items: [] },
    warningSigns: partial.warningSigns ?? ["Live listing fields are limited to what the source API returned."],
    marketValue: partial.marketValue ?? partial.askingPrice ?? partial.currentBid ?? 0,
    comparables: [],
    repair: partial.repair ?? { items: [], optimistic: 0, expected: 0, worstCase: 0, notes: "No repair estimate until inspection data exists.", kind: "unavailable" },
    duplicateGroup: partial.registration && partial.registration !== "Unavailable" ? partial.registration : null,
    listedAt: partial.listedAt ?? now,
    listingStatus: "active",
    lastVerifiedAt: now,
    doors: partial.doors ?? null,
    historyStatus: "not-checked",
  };
}

export function asFuel(value: string | undefined): Fuel {
  const text = (value ?? "").toLowerCase();
  if (text.includes("diesel")) return "Diesel";
  if (text.includes("hybrid") && text.includes("plug")) return "Plug-in hybrid";
  if (text.includes("hybrid")) return "Hybrid";
  if (text.includes("electric")) return "Electric";
  return "Petrol";
}

export function asTransmission(value: string | undefined): Transmission {
  return (value ?? "").toLowerCase().includes("manual") ? "Manual" : "Automatic";
}

export function asSeller(value: string | undefined): SellerType {
  const text = (value ?? "").toLowerCase();
  if (text.includes("private")) return "private";
  if (text.includes("trade")) return "trade";
  return "dealer";
}

export function parseYear(value: string | undefined): number {
  const match = (value ?? "").match(/(19|20)\d{2}/);
  return match ? Number(match[0]) : 0;
}

export function parseMileage(value: string | undefined): number {
  const digits = (value ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}
