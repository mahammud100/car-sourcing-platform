"use client";

import Link from "next/link";
import { Button, Empty, PageHeader } from "@/components/ui";
import { gbp, miles } from "@/lib/format";
import { listingProfit, listingRisk, purchasePrice } from "@/lib/search";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function ComparePage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;
  const listings = workspace.compareIds.map((id) => workspaceListing(workspace, id)).filter(Boolean);

  return (
    <div>
      <PageHeader
        kicker="Compare"
        title="Side-by-side vehicles"
        body="Add up to three vehicles from search or the watchlist."
        actions={<Button variant="line" onClick={() => update((current) => ({ ...current, compareIds: [] }))}>Clear</Button>}
      />
      {listings.length === 0 ? (
        <Empty title="Nothing to compare" body="Use Compare on a search card or watchlist row." action={<Link href="/desk/search"><Button>Open search</Button></Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {listings.map((listing) => (
            <article key={listing!.id} className="panel p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={listing!.photos[0]} alt="" className="mb-3 h-36 w-full rounded-xl object-cover" />
              <h2 className="font-medium">{listing!.year} {listing!.make} {listing!.model}</h2>
              <dl className="mt-3 space-y-1 text-sm">
                <div>Price {gbp(purchasePrice(listing!))}</div>
                <div>Value {gbp(listing!.marketValue)}</div>
                <div>Profit {gbp(listingProfit(listing!).grossProfit)}</div>
                <div>Max bid {gbp(listingProfit(listing!).maxRecommendedBid)}</div>
                <div>Mileage {miles(listing!.mileage)}</div>
                <div>Category {listing!.category}</div>
                <div>Risk {listingRisk(listing!)}</div>
                <div>Repair {gbp(listing!.repair.expected)}</div>
                <div>Source {listing!.sourceName}</div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
