import { distanceMiles, locationByName } from "./geo";
import { defaultAssumptions, calculateProfit } from "./finance";
import { marketplaceById } from "./marketplaces";
import type { Listing, RiskLevel, SearchFilters } from "./types";

export const emptyFilters = (): SearchFilters => ({
  query: "",
  sources: [],
  make: "",
  model: "",
  yearMin: null,
  yearMax: null,
  mileageMax: null,
  priceMin: null,
  priceMax: null,
  fuel: "",
  transmission: "",
  engineMin: null,
  engineMax: null,
  bodyType: "",
  location: "",
  distanceMiles: null,
  categoryS: true,
  categoryN: true,
  cleanTitle: true,
  mechanicalFaults: "any",
  accidentDamage: "any",
  auctionStatus: "",
  privateSeller: true,
  tradeSeller: true,
  dealerListing: true,
  maxRepairBudget: null,
  minEstimatedProfit: null,
  risk: "any",
  sort: "profit",
  dedupe: true,
});

export function purchasePrice(listing: Listing): number {
  return listing.currentBid ?? listing.askingPrice ?? listing.buyNow ?? 0;
}

export function listingProfit(listing: Listing) {
  const fees = marketplaceById(listing.sourceId)?.feeSchedule ?? null;
  return calculateProfit(defaultAssumptions(listing, fees));
}

export function listingRisk(listing: Listing): RiskLevel {
  let score = 0;
  if (listing.category === "S") score += 3;
  if (listing.category === "N") score += 2;
  if (listing.mechanicalFaults) score += 2;
  if (listing.accidentDamage) score += 1;
  if (listing.mileage > 100000) score += 1;
  if (listing.warningSigns.length > 2) score += 1;
  if (score >= 4) return "high";
  if (score >= 2) return "medium";
  return "low";
}

export function searchListings(listings: Listing[], filters: SearchFilters): Listing[] {
  const origin = filters.location ? locationByName(filters.location) : undefined;
  let results = listings.filter((listing) => {
    const hay = `${listing.make} ${listing.model} ${listing.derivative} ${listing.registration} ${listing.location}`.toLowerCase();
    if (filters.query && !hay.includes(filters.query.toLowerCase())) return false;
    if (filters.sources.length && !filters.sources.includes(listing.sourceId)) return false;
    if (filters.make && listing.make !== filters.make) return false;
    if (filters.model && listing.model !== filters.model) return false;
    if (filters.yearMin && listing.year < filters.yearMin) return false;
    if (filters.yearMax && listing.year > filters.yearMax) return false;
    if (filters.mileageMax && listing.mileage > filters.mileageMax) return false;
    const price = purchasePrice(listing);
    if (filters.priceMin && price < filters.priceMin) return false;
    if (filters.priceMax && price > filters.priceMax) return false;
    if (filters.fuel && listing.fuel !== filters.fuel) return false;
    if (filters.transmission && listing.transmission !== filters.transmission) return false;
    if (filters.engineMin && listing.engineSize < filters.engineMin) return false;
    if (filters.engineMax && listing.engineSize > filters.engineMax) return false;
    if (filters.bodyType && listing.bodyType !== filters.bodyType) return false;
    if (filters.location && filters.distanceMiles && origin) {
      if (distanceMiles(origin, listing) > filters.distanceMiles) return false;
    } else if (filters.location && listing.location !== filters.location && listing.region !== filters.location) {
      return false;
    }
    if (listing.category === "S" && !filters.categoryS) return false;
    if (listing.category === "N" && !filters.categoryN) return false;
    if (listing.category === "clean" && !filters.cleanTitle) return false;
    if (filters.mechanicalFaults === "yes" && !listing.mechanicalFaults) return false;
    if (filters.mechanicalFaults === "no" && listing.mechanicalFaults) return false;
    if (filters.accidentDamage === "yes" && !listing.accidentDamage) return false;
    if (filters.accidentDamage === "no" && listing.accidentDamage) return false;
    if (filters.auctionStatus && listing.auctionStatus !== filters.auctionStatus) return false;
    if (listing.sellerType === "private" && !filters.privateSeller) return false;
    if (listing.sellerType === "trade" && !filters.tradeSeller) return false;
    if (listing.sellerType === "dealer" && !filters.dealerListing) return false;
    if (filters.maxRepairBudget !== null && listing.repair.expected > filters.maxRepairBudget) return false;
    const profit = listingProfit(listing).grossProfit;
    if (filters.minEstimatedProfit !== null && (profit ?? -Infinity) < filters.minEstimatedProfit) return false;
    if (filters.risk !== "any" && listingRisk(listing) !== filters.risk) return false;
    return true;
  });

  if (filters.dedupe) {
    const seen = new Map<string, Listing>();
    const unique: Listing[] = [];
    for (const listing of results) {
      const key = listing.duplicateGroup ?? listing.registration;
      const existing = seen.get(key);
      if (!existing) {
        seen.set(key, listing);
        unique.push(listing);
      } else if (purchasePrice(listing) < purchasePrice(existing)) {
        const idx = unique.findIndex((item) => item.id === existing.id);
        unique[idx] = listing;
        seen.set(key, listing);
      }
    }
    results = unique;
  }

  results.sort((a, b) => {
    if (filters.sort === "price") return purchasePrice(a) - purchasePrice(b);
    if (filters.sort === "value") return b.marketValue - a.marketValue;
    if (filters.sort === "newest") return b.listedAt.localeCompare(a.listedAt);
    return (listingProfit(b).grossProfit ?? -99999) - (listingProfit(a).grossProfit ?? -99999);
  });

  return results;
}

export function exportCsv(listings: Listing[]): string {
  const header = [
    "id",
    "source",
    "origin",
    "registration",
    "make",
    "model",
    "year",
    "mileage",
    "price",
    "marketValue",
    "category",
    "location",
  ];
  const rows = listings.map((listing) =>
    [
      listing.id,
      listing.sourceName,
      listing.originLabel,
      listing.registration,
      listing.make,
      listing.model,
      listing.year,
      listing.mileage,
      purchasePrice(listing),
      listing.marketValue,
      listing.category,
      listing.location,
    ].join(","),
  );
  return [header.join(","), ...rows].join("\n");
}
