import "server-only";

import { ebayConfigured } from "./status";
import { asFuel, asSeller, asTransmission, blankLiveListing, parseMileage, parseYear } from "./map-listing";
import type { Listing } from "../types";

const TOKEN_URL = "https://api.ebay.com/identity/v1/oauth2/token";
const SEARCH_URL = "https://api.ebay.com/buy/browse/v1/item_summary/search";
const PAGE_SIZE = 200;
const MAX_PAGES = 50;

let cachedToken: { value: string; expiresAt: number } | null = null;

async function ebayToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;
  const id = process.env.EBAY_MOTORS_CLIENT_ID!.trim();
  const secret = process.env.EBAY_MOTORS_CLIENT_SECRET!.trim();
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials&scope=https://api.ebay.com/oauth/api_scope",
  });
  if (!response.ok) throw new Error(`eBay token request failed (${response.status})`);
  const payload = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new Error("eBay token response did not include an access token");
  cachedToken = { value: payload.access_token, expiresAt: Date.now() + (payload.expires_in ?? 7200) * 1000 };
  return cachedToken.value;
}

function aspect(item: EbayItem, name: string) {
  return item.localizedAspects?.find((entry) => entry.name.toLowerCase() === name.toLowerCase())?.value;
}

interface EbayItem {
  itemId?: string;
  title?: string;
  itemWebUrl?: string;
  price?: { value?: string };
  image?: { imageUrl?: string };
  thumbnailImages?: { imageUrl?: string }[];
  condition?: string;
  itemLocation?: { city?: string; country?: string };
  seller?: { username?: string; feedbackPercentage?: string };
  buyingOptions?: string[];
  itemCreationDate?: string;
  shortDescription?: string;
  localizedAspects?: { name: string; value: string }[];
}

function mapItem(item: EbayItem): Listing | null {
  if (!item.itemId || !item.itemWebUrl) return null;
  const title = item.title ?? "eBay vehicle";
  const make = aspect(item, "Make") ?? title.split(" ")[0] ?? "Unknown";
  const model = aspect(item, "Model") ?? title.split(" ").slice(1, 3).join(" ") ?? "Unknown";
  const price = item.price?.value ? Number(item.price.value) : null;
  const photos = [item.image?.imageUrl, ...(item.thumbnailImages ?? []).map((image) => image.imageUrl)].filter(
    (value): value is string => Boolean(value),
  );
  return blankLiveListing({
    id: `ebay-${item.itemId}`,
    sourceId: "ebay-motors",
    sourceName: "eBay Motors",
    sourceKind: item.buyingOptions?.includes("AUCTION") ? "auction" : "classified",
    originalUrl: item.itemWebUrl,
    make,
    model,
    derivative: aspect(item, "Derivative") ?? title,
    year: parseYear(aspect(item, "Year") ?? title),
    mileage: parseMileage(aspect(item, "Mileage") ?? aspect(item, "Miles")),
    registration: aspect(item, "Registration Number") ?? aspect(item, "VRM") ?? "Unavailable",
    fuel: asFuel(aspect(item, "Fuel Type") ?? aspect(item, "Fuel")),
    transmission: asTransmission(aspect(item, "Transmission")),
    colour: aspect(item, "Colour") ?? aspect(item, "Color") ?? "Unavailable",
    engineLabel: aspect(item, "Engine Size") ?? "Unavailable",
    location: item.itemLocation?.city ?? "UK",
    sellerType: asSeller(item.seller?.username ? "dealer" : "private"),
    sellerName: item.seller?.username ?? null,
    askingPrice: item.buyingOptions?.includes("AUCTION") ? null : price,
    currentBid: item.buyingOptions?.includes("AUCTION") ? price : null,
    description: item.shortDescription ?? title,
    photos,
    listedAt: item.itemCreationDate ?? new Date().toISOString(),
    originLabel: "eBay Motors · live authorised listing",
  });
}

export async function fetchEbayListings(): Promise<Listing[]> {
  if (!ebayConfigured()) return [];
  const token = await ebayToken();
  const listings: Listing[] = [];
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const offset = page * PAGE_SIZE;
    const url = new URL(SEARCH_URL);
    url.searchParams.set("category_ids", "9801");
    url.searchParams.set("q", "car");
    url.searchParams.set("limit", String(PAGE_SIZE));
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("filter", "buyingOptions:{FIXED_PRICE|AUCTION}");
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_GB",
        Accept: "application/json",
      },
    });
    if (!response.ok) throw new Error(`eBay search failed (${response.status})`);
    const payload = (await response.json()) as { itemSummaries?: EbayItem[]; total?: number };
    const batch = (payload.itemSummaries ?? []).map(mapItem).filter((item): item is Listing => Boolean(item));
    listings.push(...batch);
    if (batch.length < PAGE_SIZE) break;
    if (typeof payload.total === "number" && offset + PAGE_SIZE >= payload.total) break;
  }
  return listings;
}
