import { defaultAssumptions, calculateProfit } from "./finance";
import { marketplaceById } from "./marketplaces";
import { listingRisk, purchasePrice } from "./search";
import type { AgentRules, Listing, Opportunity } from "./types";

export const seedAgents = (): AgentRules[] => [
  {
    id: "agent-bmw",
    name: "BMW Trader",
    makes: ["BMW"],
    models: ["3 Series"],
    yearMin: 2018,
    yearMax: 2022,
    transmission: "Automatic",
    maxMileage: 100000,
    maxAcquisition: 5000,
    maxTotalInvestment: null,
    acceptCategoryS: true,
    acceptCategoryN: true,
    acceptClean: true,
    maxRepair: 2000,
    minProfit: 1500,
    preferredMarketplaces: ["copart", "bca", "iaa", "synetiq", "ebay-motors"],
    conditionPreference: "Category S and N accepted if repair stays inside budget",
    notifications: true,
    searchFrequency: "daily-demo",
    status: "active",
    targetResaleNote: "Retail a repaired 3 Series against seeded comparables",
  },
  {
    id: "agent-premium",
    name: "Premium Vehicle Flipper",
    makes: ["Mercedes-Benz", "Audi", "BMW", "Land Rover"],
    models: [],
    yearMin: 2016,
    yearMax: 2023,
    transmission: "any",
    maxMileage: 90000,
    maxAcquisition: null,
    maxTotalInvestment: 10000,
    acceptCategoryS: true,
    acceptCategoryN: true,
    acceptClean: true,
    maxRepair: 2500,
    minProfit: 2000,
    preferredMarketplaces: ["copart", "bca", "autotrader", "pistonheads", "manheim"],
    conditionPreference: "Under market value, repairable premium metal",
    notifications: true,
    searchFrequency: "hourly-demo",
    status: "active",
    targetResaleNote: "Flip below-market premium cars after preparation",
  },
  {
    id: "agent-clean",
    name: "Clean Hatch Desk",
    makes: ["Volkswagen", "Ford", "Toyota", "Honda"],
    models: [],
    yearMin: 2017,
    yearMax: 2023,
    transmission: "any",
    maxMileage: 80000,
    maxAcquisition: 9000,
    maxTotalInvestment: 11000,
    acceptCategoryS: false,
    acceptCategoryN: false,
    acceptClean: true,
    maxRepair: 600,
    minProfit: 800,
    preferredMarketplaces: ["autotrader", "motors", "cargurus", "manheim"],
    conditionPreference: "Clean title, light preparation only",
    notifications: false,
    searchFrequency: "manual",
    status: "paused",
    targetResaleNote: "Low-risk retail hatchbacks",
  },
];

export function scoreOpportunity(listing: Listing, agent?: AgentRules): Opportunity {
  const fees = marketplaceById(listing.sourceId)?.feeSchedule ?? null;
  const profit = calculateProfit(defaultAssumptions(listing, fees));
  const price = purchasePrice(listing);
  const discount = listing.marketValue ? (listing.marketValue - price) / listing.marketValue : 0;
  const repairRatio = listing.marketValue ? listing.repair.expected / listing.marketValue : 1;
  const risk = listingRisk(listing);
  const reasons: string[] = [];

  let score = 40;
  score += Math.round(discount * 40);
  if (discount > 0.2) reasons.push(`Asking or current bid sits ${(discount * 100).toFixed(0)}% below the seeded market value.`);
  if ((profit.grossProfit ?? 0) > 0) {
    score += Math.min(20, Math.round((profit.grossProfit ?? 0) / 200));
    reasons.push(`Expected gross profit is ${Math.round(profit.grossProfit ?? 0)} after DEMO fee assumptions and repair.`);
  } else {
    reasons.push("Expected gross profit is thin or negative once fees and repair are included.");
  }
  if (repairRatio < 0.12) {
    score += 8;
    reasons.push("Repair estimate is modest relative to market value.");
  } else {
    score -= 6;
    reasons.push("Repair estimate is material and should be inspected before any bid.");
  }
  if (listing.category === "clean") {
    score += 6;
    reasons.push("Sample history pack shows a clean title.");
  } else {
    score -= listing.category === "S" ? 10 : 6;
    reasons.push(`Sample history pack records Category ${listing.category}.`);
  }
  if (listing.mechanicalFaults) {
    score -= 8;
    reasons.push("Listing declares a mechanical fault.");
  }
  if (risk === "high") score -= 8;
  if (agent?.preferredMarketplaces.includes(listing.sourceId)) {
    score += 4;
    reasons.push(`Source ${listing.sourceName} is on this agent's preferred marketplace list.`);
  }
  reasons.push("Scores use seeded demo data only. Recurring agent searches are simulated, not live background jobs.");

  return {
    listing,
    score: Math.max(1, Math.min(99, score)),
    reasons,
    profit,
    risk,
  };
}

export function matchAgent(agent: AgentRules, listings: Listing[]): Opportunity[] {
  if (agent.status === "paused") return [];
  return listings
    .filter((listing) => {
      if (agent.makes.length && !agent.makes.includes(listing.make)) return false;
      if (agent.models.length && !agent.models.includes(listing.model)) return false;
      if (agent.yearMin && listing.year < agent.yearMin) return false;
      if (agent.yearMax && listing.year > agent.yearMax) return false;
      if (agent.transmission !== "any" && listing.transmission !== agent.transmission) return false;
      if (agent.maxMileage && listing.mileage > agent.maxMileage) return false;
      if (listing.category === "S" && !agent.acceptCategoryS) return false;
      if (listing.category === "N" && !agent.acceptCategoryN) return false;
      if (listing.category === "clean" && !agent.acceptClean) return false;
      if (agent.maxRepair && listing.repair.expected > agent.maxRepair) return false;
      const price = purchasePrice(listing);
      if (agent.maxAcquisition && price > agent.maxAcquisition) return false;
      const opportunity = scoreOpportunity(listing, agent);
      const investment = opportunity.profit.totalAcquisition ?? price + listing.repair.expected;
      if (agent.maxTotalInvestment && investment > agent.maxTotalInvestment) return false;
      if (agent.minProfit && (opportunity.profit.grossProfit ?? -Infinity) < agent.minProfit) return false;
      if (agent.preferredMarketplaces.length && !agent.preferredMarketplaces.includes(listing.sourceId)) {
        // still allow, but preferred sources rank higher via score
      }
      return true;
    })
    .map((listing) => scoreOpportunity(listing, agent))
    .sort((a, b) => b.score - a.score);
}
