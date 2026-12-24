import "server-only";

import { seededListings } from "./catalog";
import { sql } from "./db";
import { fetchAutotraderListings } from "./integrations/autotrader";
import { fetchEbayListings } from "./integrations/ebay";
import { autotraderConfigured, ebayConfigured, liveSourceStatuses } from "./integrations/status";
import { searchListings } from "./search";
import type { Listing, SearchFilters } from "./types";

interface ListingRow {
  payload: Listing;
}

let seedPromise: Promise<void> | null = null;

function priceOf(listing: Listing) {
  return listing.currentBid ?? listing.askingPrice ?? listing.buyNow ?? 0;
}

async function upsertListing(listing: Listing, status = listing.listingStatus ?? "active") {
  const existing = await sql<{ price: string | number | null; status: string }>(
    "select price, status from listings where id = $1",
    [listing.id],
  );
  const nextPrice = priceOf(listing);
  await sql(
    `insert into listings (
      id, source_id, origin, status, registration, make, model, year, mileage, price, fuel, transmission, listed_at, last_verified_at, updated_at, payload
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,now(),now(),$14::jsonb)
    on conflict (id) do update set
      source_id = excluded.source_id,
      origin = excluded.origin,
      status = excluded.status,
      registration = excluded.registration,
      make = excluded.make,
      model = excluded.model,
      year = excluded.year,
      mileage = excluded.mileage,
      price = excluded.price,
      fuel = excluded.fuel,
      transmission = excluded.transmission,
      listed_at = excluded.listed_at,
      last_verified_at = now(),
      updated_at = now(),
      payload = excluded.payload`,
    [
      listing.id,
      listing.sourceId,
      listing.origin,
      status,
      listing.registration,
      listing.make,
      listing.model,
      listing.year,
      listing.mileage,
      nextPrice,
      listing.fuel,
      listing.transmission,
      listing.listedAt,
      JSON.stringify({ ...listing, listingStatus: status, lastVerifiedAt: new Date().toISOString() }),
    ],
  );
  if (!existing[0]) {
    await sql(
      "insert into listing_events (id, listing_id, source_id, event_type, detail) values ($1,$2,$3,$4,$5)",
      [`ev-${listing.id}-new-${Date.now()}`, listing.id, listing.sourceId, "newly-listed", listing.originLabel],
    );
  } else if (Number(existing[0].price) !== nextPrice) {
    await sql(
      "insert into listing_events (id, listing_id, source_id, event_type, detail) values ($1,$2,$3,$4,$5)",
      [`ev-${listing.id}-price-${Date.now()}`, listing.id, listing.sourceId, "price-changed", `${existing[0].price} -> ${nextPrice}`],
    );
  }
}

export async function ensureInventorySeeded() {
  seedPromise ??= (async () => {
    const count = await sql<{ count: string }>("select count(*)::text as count from listings");
    if (Number(count[0]?.count ?? 0) > 0) return;
    for (const listing of seededListings) {
      await upsertListing({
        ...listing,
        listingStatus: "active",
        lastVerifiedAt: listing.listedAt,
        historyStatus: "sample",
      });
    }
  })();
  await seedPromise;
}

async function markMissing(sourceId: string, seenIds: string[]) {
  const active = await sql<{ id: string }>(
    "select id from listings where source_id = $1 and origin = 'authorised' and status in ('active','newly-listed','price-changed')",
    [sourceId],
  );
  const seen = new Set(seenIds);
  let removed = 0;
  for (const row of active) {
    if (seen.has(row.id)) continue;
    await sql("update listings set status = 'removed', updated_at = now() where id = $1", [row.id]);
    await sql(
      "insert into listing_events (id, listing_id, source_id, event_type, detail) values ($1,$2,$3,$4,$5)",
      [`ev-${row.id}-removed-${Date.now()}`, row.id, sourceId, "removed", "Listing was not returned by the latest authorised sync."],
    );
    removed += 1;
  }
  return removed;
}

async function runSourceSync(sourceId: string, fetcher: () => Promise<Listing[]>) {
  const runId = `sync-${sourceId}-${Date.now()}`;
  await sql("insert into sync_runs (id, source_id, status) values ($1,$2,'running')", [runId, sourceId]);
  try {
    const listings = await fetcher();
    for (const listing of listings) await upsertListing(listing, "active");
    const removed = await markMissing(sourceId, listings.map((item) => item.id));
    await sql(
      "update sync_runs set status = 'ok', finished_at = now(), fetched = $2, upserted = $3, removed = $4 where id = $1",
      [runId, listings.length, listings.length, removed],
    );
    return { sourceId, fetched: listings.length, removed, error: null as string | null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    await sql("update sync_runs set status = 'error', finished_at = now(), error = $2 where id = $1", [runId, message]);
    return { sourceId, fetched: 0, removed: 0, error: message };
  }
}

export async function syncLiveInventory() {
  await ensureInventorySeeded();
  const results = [];
  if (ebayConfigured()) results.push(await runSourceSync("ebay-motors", fetchEbayListings));
  if (autotraderConfigured()) results.push(await runSourceSync("autotrader", fetchAutotraderListings));
  return results;
}

export async function getListing(id: string): Promise<Listing | null> {
  await ensureInventorySeeded();
  const rows = await sql<ListingRow>("select payload from listings where id = $1", [id]);
  return rows[0]?.payload ?? null;
}

export async function searchInventory(filters: SearchFilters, page = 1, pageSize = 24) {
  await ensureInventorySeeded();
  const rows = await sql<ListingRow>(
    "select payload from listings where status in ('active','newly-listed','price-changed') order by listed_at desc nulls last",
  );
  const listings = rows.map((row) => row.payload);
  const matched = searchListings(listings, filters);
  const start = Math.max(0, (page - 1) * pageSize);
  return {
    total: matched.length,
    page,
    pageSize,
    results: matched.slice(start, start + pageSize),
  };
}

export async function inventoryStats() {
  await ensureInventorySeeded();
  const totals = await sql<{ origin: string; status: string; count: string }>(
    "select origin, status, count(*)::text as count from listings group by origin, status",
  );
  const bySource = await sql<{ source_id: string; origin: string; count: string }>(
    "select source_id, origin, count(*)::text as count from listings where status in ('active','newly-listed','price-changed') group by source_id, origin order by source_id",
  );
  const today = await sql<{ event_type: string; count: string }>(
    "select event_type, count(*)::text as count from listing_events where created_at >= date_trunc('day', now()) group by event_type",
  );
  const lastSync = await sql<{ source_id: string; status: string; finished_at: string | null; error: string | null }>(
    "select distinct on (source_id) source_id, status, finished_at, error from sync_runs order by source_id, started_at desc",
  );
  const genuineActive = totals
    .filter((row) => row.origin === "authorised" && ["active", "newly-listed", "price-changed"].includes(row.status))
    .reduce((sum, row) => sum + Number(row.count), 0);
  const sampleActive = totals
    .filter((row) => row.origin === "simulated" && ["active", "newly-listed", "price-changed"].includes(row.status))
    .reduce((sum, row) => sum + Number(row.count), 0);
  return {
    genuineActive,
    sampleActive,
    bySource,
    today,
    lastSync,
    sources: liveSourceStatuses(),
  };
}
