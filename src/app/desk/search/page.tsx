"use client";

import { useEffect, useState } from "react";
import { Button, Empty, Field, Input, PageHeader, Select } from "@/components/ui";
import { VehicleCard } from "@/components/vehicle-card";
import { marketplaces } from "@/lib/marketplaces";
import { locations } from "@/lib/geo";
import { emptyFilters, exportCsv } from "@/lib/search";
import { useStore } from "@/lib/store";
import type { Listing, SearchFilters } from "@/lib/types";

const makes = ["", "BMW", "Mercedes-Benz", "Audi", "Land Rover", "Volkswagen", "Ford", "Toyota", "Tesla", "Porsche"];

export default function SearchPage() {
  const { workspace, update } = useStore();
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters());
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const makesModels = [...new Set(results.filter((item) => !filters.make || item.make === filters.make).map((item) => item.model))];

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.query) params.set("query", filters.query);
    if (filters.sources.length) params.set("sources", filters.sources.join(","));
    if (filters.make) params.set("make", filters.make);
    if (filters.model) params.set("model", filters.model);
    if (filters.yearMin) params.set("yearMin", String(filters.yearMin));
    if (filters.yearMax) params.set("yearMax", String(filters.yearMax));
    if (filters.mileageMax) params.set("mileageMax", String(filters.mileageMax));
    if (filters.priceMin) params.set("priceMin", String(filters.priceMin));
    if (filters.priceMax) params.set("priceMax", String(filters.priceMax));
    if (filters.fuel) params.set("fuel", filters.fuel);
    if (filters.transmission) params.set("transmission", filters.transmission);
    params.set("sort", filters.sort);
    params.set("page", String(page));
    params.set("pageSize", "24");
    setLoading(true);
    void fetch(`/api/listings?${params.toString()}`)
      .then((response) => response.json())
      .then((payload: { results?: Listing[]; total?: number }) => {
        setResults(payload.results ?? []);
        setTotal(payload.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [filters, page]);

  if (!workspace) return null;

  function patch(partial: Partial<SearchFilters>) {
    setPage(1);
    setFilters((current) => ({ ...current, ...partial }));
  }

  function download() {
    const blob = new Blob([exportCsv(results)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vantage-demo-search.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        kicker="Unified search"
        title="Auction and classified market"
        body="Search uses stored inventory. Live authorised listings appear only after an official marketplace API is connected. Sample listings stay labelled."
        actions={
          <>
            <Button variant="line" onClick={download}>Export CSV</Button>
            <Button
              variant="line"
              onClick={() =>
                update((current) => ({
                  ...current,
                  savedSearches: [
                    { id: `ss-${Date.now()}`, name: filters.make || "Saved search", filters, createdAt: new Date().toISOString() },
                    ...current.savedSearches,
                  ],
                }))
              }
            >
              Save search
            </Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
        <aside className="panel space-y-3 p-4">
          <Field label="Keyword"><Input value={filters.query} onChange={(e) => patch({ query: e.target.value })} /></Field>
          <Field label="Make">
            <Select value={filters.make} onChange={(e) => patch({ make: e.target.value, model: "" })}>
              {makes.map((make) => <option key={make} value={make}>{make || "Any make"}</option>)}
            </Select>
          </Field>
          <Field label="Model">
            <Select value={filters.model} onChange={(e) => patch({ model: e.target.value })}>
              <option value="">Any model</option>
              {makesModels.map((model) => <option key={model}>{model}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Year min"><Input type="number" value={filters.yearMin ?? ""} onChange={(e) => patch({ yearMin: e.target.value ? Number(e.target.value) : null })} /></Field>
            <Field label="Year max"><Input type="number" value={filters.yearMax ?? ""} onChange={(e) => patch({ yearMax: e.target.value ? Number(e.target.value) : null })} /></Field>
          </div>
          <Field label="Max mileage"><Input type="number" value={filters.mileageMax ?? ""} onChange={(e) => patch({ mileageMax: e.target.value ? Number(e.target.value) : null })} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Price min"><Input type="number" value={filters.priceMin ?? ""} onChange={(e) => patch({ priceMin: e.target.value ? Number(e.target.value) : null })} /></Field>
            <Field label="Price max"><Input type="number" value={filters.priceMax ?? ""} onChange={(e) => patch({ priceMax: e.target.value ? Number(e.target.value) : null })} /></Field>
          </div>
          <Field label="Fuel">
            <Select value={filters.fuel} onChange={(e) => patch({ fuel: e.target.value })}>
              <option value="">Any</option>
              {["Petrol", "Diesel", "Hybrid", "Electric", "Plug-in hybrid"].map((item) => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Transmission">
            <Select value={filters.transmission} onChange={(e) => patch({ transmission: e.target.value })}>
              <option value="">Any</option>
              <option>Automatic</option>
              <option>Manual</option>
            </Select>
          </Field>
          <Field label="Body">
            <Select value={filters.bodyType} onChange={(e) => patch({ bodyType: e.target.value })}>
              <option value="">Any</option>
              {["Hatchback", "Saloon", "Estate", "SUV", "Coupe"].map((item) => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Location">
            <Select value={filters.location} onChange={(e) => patch({ location: e.target.value })}>
              <option value="">Any</option>
              {locations.map((item) => <option key={item.name}>{item.name}</option>)}
            </Select>
          </Field>
          <Field label="Distance miles"><Input type="number" value={filters.distanceMiles ?? ""} onChange={(e) => patch({ distanceMiles: e.target.value ? Number(e.target.value) : null })} /></Field>
          <Field label="Auction status">
            <Select value={filters.auctionStatus} onChange={(e) => patch({ auctionStatus: e.target.value })}>
              <option value="">Any</option>
              <option value="live">Live</option>
              <option value="ending-soon">Ending soon</option>
              <option value="buy-now">Buy now</option>
              <option value="classified">Classified</option>
            </Select>
          </Field>
          <Field label="Risk">
            <Select value={filters.risk} onChange={(e) => patch({ risk: e.target.value as SearchFilters["risk"] })}>
              <option value="any">Any</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
          <Field label="Max repair budget"><Input type="number" value={filters.maxRepairBudget ?? ""} onChange={(e) => patch({ maxRepairBudget: e.target.value ? Number(e.target.value) : null })} /></Field>
          <Field label="Min estimated profit"><Input type="number" value={filters.minEstimatedProfit ?? ""} onChange={(e) => patch({ minEstimatedProfit: e.target.value ? Number(e.target.value) : null })} /></Field>
          <Field label="Sort">
            <Select value={filters.sort} onChange={(e) => patch({ sort: e.target.value as SearchFilters["sort"] })}>
              <option value="profit">Expected profit</option>
              <option value="price">Purchase price</option>
              <option value="value">Estimated value</option>
              <option value="newest">Newest</option>
            </Select>
          </Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.categoryS} onChange={(e) => patch({ categoryS: e.target.checked })} /> Category S</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.categoryN} onChange={(e) => patch({ categoryN: e.target.checked })} /> Category N</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.cleanTitle} onChange={(e) => patch({ cleanTitle: e.target.checked })} /> Clean title</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.privateSeller} onChange={(e) => patch({ privateSeller: e.target.checked })} /> Private seller</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.tradeSeller} onChange={(e) => patch({ tradeSeller: e.target.checked })} /> Trade seller</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.dealerListing} onChange={(e) => patch({ dealerListing: e.target.checked })} /> Dealer listing</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.dedupe} onChange={(e) => patch({ dedupe: e.target.checked })} /> Deduplicate</label>
          <div className="text-xs text-[#9aa3b2]">Sources</div>
          <div className="grid max-h-40 gap-1 overflow-y-auto text-sm">
            {marketplaces.map((market) => (
              <label key={market.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.sources.includes(market.id)}
                  onChange={(e) =>
                    patch({
                      sources: e.target.checked
                        ? [...filters.sources, market.id]
                        : filters.sources.filter((id) => id !== market.id),
                    })
                  }
                />
                {market.name}
              </label>
            ))}
          </div>
          {workspace.savedSearches.length ? (
            <div className="space-y-2">
              <div className="text-xs text-[#9aa3b2]">Saved searches</div>
              {workspace.savedSearches.map((item) => (
                <button key={item.id} className="block text-left text-sm text-[#3dd68c]" onClick={() => setFilters(item.filters)}>
                  {item.name}
                </button>
              ))}
            </div>
          ) : null}
        </aside>
        <section>
          <div className="mb-4 text-sm text-[#9aa3b2]">
            {loading ? "Loading inventory…" : `${total} vehicles · page ${page}`}
            {workspace.compareIds.length ? ` · ${workspace.compareIds.length} in compare` : ""}
          </div>
          {results.length === 0 ? (
            <Empty title="No vehicles match" body="Widen the filters or connect an official marketplace API for live listings." action={<Button onClick={() => setFilters(emptyFilters())}>Reset filters</Button>} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {results.map((listing) => (
                <VehicleCard
                  key={listing.id}
                  listing={listing}
                  saved={workspace.watchlist.some((item) => item.listingId === listing.id)}
                  compared={workspace.compareIds.includes(listing.id)}
                  onSave={() =>
                    update((current) => ({
                      ...current,
                      watchlist: current.watchlist.some((item) => item.listingId === listing.id)
                        ? current.watchlist.filter((item) => item.listingId !== listing.id)
                        : [...current.watchlist, { listingId: listing.id, notes: "", maxBid: null, favourite: false, savedAt: new Date().toISOString(), status: "watching" }],
                    }))
                  }
                  onCompare={() =>
                    update((current) => ({
                      ...current,
                      compareIds: current.compareIds.includes(listing.id)
                        ? current.compareIds
                        : [...current.compareIds, listing.id].slice(-3),
                    }))
                  }
                />
              ))}
            </div>
          )}
          {total > 24 ? (
            <div className="mt-4 flex gap-2">
              <Button variant="line" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</Button>
              <Button variant="line" disabled={page * 24 >= total} onClick={() => setPage((current) => current + 1)}>Next</Button>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
