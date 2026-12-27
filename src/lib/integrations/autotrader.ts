import "server-only";

import { autotraderConfigured } from "./status";
import { asFuel, asSeller, asTransmission, blankLiveListing } from "./map-listing";
import type { Listing } from "../types";

const PAGE_SIZE = 50;
const MAX_PAGES = 200;

let cachedToken: { value: string; expiresAt: number } | null = null;

function autotraderBase() {
  return process.env.AUTOTRADER_API_ENV === "production"
    ? "https://api.autotrader.co.uk"
    : "https://api-sandbox.autotrader.co.uk";
}

async function autotraderToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  const body = new URLSearchParams({
    key: process.env.AUTOTRADER_API_KEY!.trim(),
    secret: process.env.AUTOTRADER_API_SECRET!.trim(),
  });
  const response = await fetch(`${autotraderBase()}/authenticate`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) throw new Error(`AutoTrader authentication failed (${response.status})`);
  const payload = (await response.json()) as { access_token?: string; expires_at?: string };
  if (!payload.access_token) throw new Error("AutoTrader authentication did not return a token");
  cachedToken = {
    value: payload.access_token,
    expiresAt: payload.expires_at ? Date.parse(payload.expires_at) : Date.now() + 14 * 60_000,
  };
  return cachedToken.value;
}

interface AutotraderResult {
  vehicle?: {
    registration?: string;
    vin?: string;
    make?: string;
    model?: string;
    derivative?: string;
    yearOfManufacture?: number;
    odometerReadingMiles?: number;
    fuelType?: string;
    transmissionType?: string;
    bodyType?: string;
    colour?: string;
    doors?: number;
  };
  advertiser?: { name?: string; advertiserType?: string; location?: { town?: string; county?: string } };
  advert?: { forecourtPrice?: { amountGBP?: number }; description?: string; priceIndicatorRating?: string };
  media?: { images?: { href?: string }[] };
  metadata?: { searchId?: string; dateOnForecourt?: string; lastUpdated?: string };
}

function mapResult(result: AutotraderResult): Listing | null {
  const searchId = result.metadata?.searchId;
  const make = result.vehicle?.make;
  const model = result.vehicle?.model;
  if (!searchId || !make || !model) return null;
  const registration = result.vehicle?.registration ?? "Unavailable";
  return blankLiveListing({
    id: `autotrader-${searchId}`,
    sourceId: "autotrader",
    sourceName: "AutoTrader",
    sourceKind: "classified",
    originalUrl: registration !== "Unavailable"
      ? `https://www.autotrader.co.uk/car-details/${searchId}`
      : `https://www.autotrader.co.uk/car-search?postcode=UK`,
    registration,
    vin: result.vehicle?.vin ?? null,
    make,
    model,
    derivative: result.vehicle?.derivative ?? model,
    year: result.vehicle?.yearOfManufacture ?? 0,
    mileage: result.vehicle?.odometerReadingMiles ?? 0,
    fuel: asFuel(result.vehicle?.fuelType),
    transmission: asTransmission(result.vehicle?.transmissionType),
    colour: result.vehicle?.colour ?? "Unavailable",
    doors: result.vehicle?.doors ?? null,
    location: result.advertiser?.location?.town ?? "UK",
    region: result.advertiser?.location?.county ?? "UK",
    sellerType: asSeller(result.advertiser?.advertiserType),
    sellerName: result.advertiser?.name ?? null,
    askingPrice: result.advert?.forecourtPrice?.amountGBP ?? null,
    description: result.advert?.description ?? `${make} ${model}`,
    photos: (result.media?.images ?? []).map((image) => image.href).filter((href): href is string => Boolean(href)),
    listedAt: result.metadata?.dateOnForecourt ?? new Date().toISOString(),
    originLabel: "AutoTrader · live authorised listing",
  });
}

export async function fetchAutotraderListings(): Promise<Listing[]> {
  if (!autotraderConfigured()) return [];
  const token = await autotraderToken();
  const listings: Listing[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = new URL(`${autotraderBase()}/search`);
    url.searchParams.set("page", String(page));
    url.searchParams.set("pageSize", String(PAGE_SIZE));
    url.searchParams.set("searchType", "public");
    const advertiserId = process.env.AUTOTRADER_ADVERTISER_ID?.trim();
    if (advertiserId) url.searchParams.set("advertiserId", advertiserId);
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`AutoTrader search failed (${response.status})`);
    const payload = (await response.json()) as { results?: AutotraderResult[]; totalResults?: number };
    const batch = (payload.results ?? []).map(mapResult).filter((item): item is Listing => Boolean(item));
    listings.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    if (typeof payload.totalResults === "number" && page * PAGE_SIZE >= payload.totalResults) break;
  }
  return listings;
}
