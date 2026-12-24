import { matchAgent, seedAgents } from "./agents";
import { listingProfit, purchasePrice, searchListings, emptyFilters } from "./search";
import type { Listing, WatchItem, InventoryItem, AgentRules } from "./types";
import { gbp } from "./format";

export interface AssistantAnswer {
  text: string;
  listingIds: string[];
}

export function answerAssistant(
  question: string,
  listings: Listing[],
  watchlist: WatchItem[],
  inventory: InventoryItem[],
  agents: AgentRules[] = seedAgents(),
): AssistantAnswer {
  const q = question.toLowerCase();

  if (q.includes("bmw") && (q.includes("5,000") || q.includes("5000") || q.includes("under"))) {
    const filters = emptyFilters();
    filters.make = "BMW";
    filters.priceMax = 5000;
    filters.sort = "profit";
    const found = searchListings(listings, filters)
      .filter((listing) => (listingProfit(listing).grossProfit ?? 0) > 0)
      .slice(0, 5);
    return {
      listingIds: found.map((item) => item.id),
      text: found.length
        ? `From stored demo listings, the five most profitable BMWs under £5,000 are: ${found
            .map(
              (item) =>
                `${item.year} ${item.make} ${item.model} ${item.registration} at ${gbp(purchasePrice(item))} with expected gross ${gbp(listingProfit(item).grossProfit)}`,
            )
            .join("; ")}.`
        : "No stored BMW listings under £5,000 currently show a positive expected gross profit.",
    };
  }

  if (q.includes("highest") && (q.includes("return") || q.includes("saved"))) {
    const saved = watchlist
      .map((item) => listings.find((listing) => listing.id === item.listingId))
      .filter((item): item is Listing => Boolean(item));
    const ranked = saved
      .map((listing) => ({ listing, roi: listingProfit(listing).roi ?? -1 }))
      .sort((a, b) => b.roi - a.roi);
    const best = ranked[0];
    return {
      listingIds: best ? [best.listing.id] : [],
      text: best
        ? `The saved car with the highest expected return is ${best.listing.year} ${best.listing.make} ${best.listing.model} ${best.listing.registration}, with ROI ${(best.roi * 100).toFixed(1)}% on the demo calculation.`
        : "There are no saved cars in this workspace.",
    };
  }

  if (q.includes("mercedes") && (q.includes("bid") || q.includes("how much"))) {
    const merc = listings
      .filter((listing) => listing.make === "Mercedes-Benz")
      .map((listing) => ({ listing, max: listingProfit(listing).maxRecommendedBid }))
      .filter((item) => item.max !== null)
      .sort((a, b) => (b.max ?? 0) - (a.max ?? 0))[0];
    return {
      listingIds: merc ? [merc.listing.id] : [],
      text: merc
        ? `For ${merc.listing.year} ${merc.listing.make} ${merc.listing.model} ${merc.listing.registration}, the demo maximum recommended bid is ${gbp(merc.max)} after target profit, contingency, and DEMO fee assumptions. This is not a live bid.`
        : "No Mercedes listing currently has a complete max-bid calculation.",
    };
  }

  if (q.includes("category n") && (q.includes("2,000") || q.includes("2000"))) {
    const found = listings.filter(
      (listing) => listing.category === "N" && (listingProfit(listing).grossProfit ?? 0) > 2000,
    );
    return {
      listingIds: found.slice(0, 8).map((item) => item.id),
      text: found.length
        ? `${found.length} stored Category N cars show expected profit over £2,000. Examples: ${found
            .slice(0, 5)
            .map((item) => `${item.make} ${item.model} ${item.registration} (${gbp(listingProfit(item).grossProfit)})`)
            .join("; ")}.`
        : "No stored Category N cars currently show expected profit over £2,000.",
    };
  }

  if (q.includes("compare")) {
    const picks = listings.slice(0, 3);
    return {
      listingIds: picks.map((item) => item.id),
      text: `Comparison from stored data: ${picks
        .map(
          (item) =>
            `${item.make} ${item.model} ${item.registration}: price ${gbp(purchasePrice(item))}, value ${gbp(item.marketValue)}, profit ${gbp(listingProfit(item).grossProfit)}`,
        )
        .join(" | ")}.`,
    };
  }

  if (q.includes("approaching") || q.includes("auction close") || q.includes("ending")) {
    const found = listings
      .filter((listing) => listing.closesInHours !== null && listing.closesInHours <= 8)
      .sort((a, b) => (a.closesInHours ?? 99) - (b.closesInHours ?? 99));
    return {
      listingIds: found.slice(0, 8).map((item) => item.id),
      text: found.length
        ? `${found.length} sample auctions close within 8 hours. Soonest: ${found
            .slice(0, 5)
            .map((item) => `${item.make} ${item.model} on ${item.sourceName} in ${item.closesInHours}h`)
            .join("; ")}.`
        : "No sample auctions are inside the 8-hour window.",
    };
  }

  if (q.includes("invested") || q.includes("stock") || q.includes("money")) {
    const invested = inventory.reduce((sum, item) => sum + item.acquisitionCost + item.repairSpent, 0);
    return {
      listingIds: inventory.map((item) => item.listingId),
      text: `Demo stock currently holds ${inventory.length} vehicles with ${gbp(invested)} invested in acquisition and repair spend.`,
    };
  }

  if (q.includes("agent") || q.includes("bmw trader")) {
    const agent = agents.find((item) => item.name.toLowerCase().includes("bmw")) ?? agents[0];
    const matches = agent ? matchAgent(agent, listings).slice(0, 5) : [];
    return {
      listingIds: matches.map((item) => item.listing.id),
      text: agent
        ? `${agent.name} currently matches ${matches.length} stored demo vehicles. Top score ${matches[0]?.score ?? "n/a"}. Recurring searches are simulated.`
        : "No agents are configured.",
    };
  }

  return {
    listingIds: [],
    text: "I can answer from stored demo data: profitable BMWs under £5,000, saved car with highest expected return, Mercedes max bid, Category N cars over £2,000 profit, a three-car comparison, auctions approaching close, and money invested in stock.",
  };
}
