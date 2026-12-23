import { describe, expect, it } from "vitest";
import { calculateProfit, defaultAssumptions } from "./finance";
import { seededListings } from "./catalog";
import { marketplaceById } from "./marketplaces";
import { searchListings, emptyFilters } from "./search";
import { matchAgent, seedAgents } from "./agents";
import { answerAssistant } from "./assistant";
import { seedWorkspace } from "./workspace-seed";

describe("profit and max bid", () => {
  it("does not invent VAT or net profit when those assumptions are missing", () => {
    const result = calculateProfit({
      purchasePrice: 4000,
      buyerPremiumRate: 0.1,
      lotFee: 95,
      internetFee: 79,
      adminFee: 25,
      vatApplicable: null,
      vatRate: null,
      transport: 180,
      collection: 75,
      storage: 40,
      parts: 200,
      labour: 200,
      bodywork: 0,
      paint: 100,
      mot: 0,
      valeting: 120,
      insurance: 45,
      other: 0,
      expectedResale: 9000,
      operatingCosts: null,
      taxRate: null,
      targetProfit: 1500,
      contingency: 250,
    });
    expect(result.vatOnFees).toBeNull();
    expect(result.totalAcquisition).toBeNull();
    expect(result.netProfit).toBeNull();
    expect(result.missingAssumptions).toContain("VAT applicability");
  });

  it("computes acquisition, profit, ROI, and a max bid from complete assumptions", () => {
    const result = calculateProfit({
      purchasePrice: 4000,
      buyerPremiumRate: 0.1,
      lotFee: 100,
      internetFee: 50,
      adminFee: 25,
      vatApplicable: true,
      vatRate: 0.2,
      transport: 180,
      collection: 75,
      storage: 40,
      parts: 200,
      labour: 200,
      bodywork: 0,
      paint: 100,
      mot: 0,
      valeting: 120,
      insurance: 45,
      other: 0,
      expectedResale: 9000,
      operatingCosts: 200,
      taxRate: 0.2,
      targetProfit: 1500,
      contingency: 250,
    });
    expect(result.buyerPremium).toBe(400);
    expect(result.vatOnFees).toBe(115);
    expect(result.totalAcquisition).toBe(5650);
    expect(result.grossProfit).toBe(3350);
    expect(result.breakEven).toBe(5650);
    expect(result.netProfit).toBe(2520);
    expect(result.maxRecommendedBid).toBeGreaterThan(0);
    expect(result.maxRecommendedBid!).toBeLessThan(9000);
  });

  it("updates max bid when target profit changes", () => {
    const listing = seededListings[0]!;
    const fees = marketplaceById(listing.sourceId)?.feeSchedule ?? null;
    const base = defaultAssumptions(listing, fees);
    const lowTarget = calculateProfit({ ...base, targetProfit: 1000 });
    const highTarget = calculateProfit({ ...base, targetProfit: 2500 });
    expect(lowTarget.maxRecommendedBid).toBeGreaterThan(highTarget.maxRecommendedBid ?? 0);
  });
});

describe("search, agents, assistant, isolation", () => {
  it("seeds more than 100 listings and can search them", () => {
    expect(seededListings.length).toBeGreaterThan(100);
    const results = searchListings(seededListings, emptyFilters());
    expect(results.length).toBeGreaterThan(50);
  });

  it("finds BMW Trader matches in sample data", () => {
    const agent = seedAgents()[0]!;
    const matches = matchAgent(agent, seededListings);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0]!.listing.make).toBe("BMW");
  });

  it("answers assistant questions from stored calculations", () => {
    const workspace = seedWorkspace("user-mahad");
    const answer = answerAssistant(
      "Show me five profitable BMWs under £5,000",
      seededListings,
      workspace.watchlist,
      workspace.inventory,
    );
    expect(answer.listingIds.length).toBeGreaterThan(0);
    expect(answer.text.toLowerCase()).toContain("bmw");
  });

  it("keeps demo workspaces isolated by user id", () => {
    const mahad = seedWorkspace("user-mahad");
    const alex = seedWorkspace("user-alex");
    expect(mahad.watchlist.length).toBeGreaterThanOrEqual(10);
    expect(alex.watchlist.some((item) => item.listingId === "feat-01")).toBe(false);
  });
});
