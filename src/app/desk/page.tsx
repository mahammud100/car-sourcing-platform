"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Stat, PageHeader, Badge } from "@/components/ui";
import { VehicleCard } from "@/components/vehicle-card";
import { gbp } from "@/lib/format";
import { matchAgent } from "@/lib/agents";
import { listingProfit, purchasePrice } from "@/lib/search";
import { workspaceListing, workspaceListings } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function CommandPage() {
  const { workspace, update } = useStore();
  const [live, setLive] = useState<{ genuineActive: number; sampleActive: number } | null>(null);
  useEffect(() => {
    void fetch("/api/inventory/stats")
      .then((response) => response.json())
      .then((payload) => setLive(payload))
      .catch(() => setLive(null));
  }, []);
  if (!workspace) return null;
  const listings = workspaceListings(workspace);
  const saved = workspace.watchlist
    .map((item) => workspaceListing(workspace, item.listingId))
    .filter(Boolean);
  const invested = workspace.inventory.reduce((sum, item) => sum + item.acquisitionCost + item.repairSpent, 0);
  const ending = listings.filter((item) => item.closesInHours !== null && item.closesInHours <= 8).slice(0, 3);
  const agent = workspace.agents.find((item) => item.status === "active");
  const matches = agent ? matchAgent(agent, listings).slice(0, 3) : [];
  const best = [...listings].sort((a, b) => (listingProfit(b).grossProfit ?? 0) - (listingProfit(a).grossProfit ?? 0))[0];

  return (
    <div>
      <PageHeader
        kicker="Command"
        title="Trading desk"
        body="Genuine listing counts come from stored inventory after official API syncs. Sample listings stay labelled. Paid history checks stay unavailable until a licensed provider is connected."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Genuine active listings" value={live?.genuineActive ?? 0} hint="Official APIs only" />
        <Stat label="Sample listings" value={live?.sampleActive ?? listings.length} hint="Labelled demo inventory" />
        <Stat label="Watchlist" value={workspace.watchlist.length} hint="Saved opportunities" />
        <Stat label="Stock invested" value={gbp(invested)} hint="Acquisition + repair spend" />
        <Stat label="Best expected profit" value={gbp(best ? listingProfit(best).grossProfit : null)} hint={best ? `${best.make} ${best.model}` : ""} />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-medium">Ending soon</h2>
            <Link href="/desk/search" className="text-sm text-[#3dd68c]">Search market</Link>
          </div>
          <div className="grid gap-4">
            {ending.map((listing) => (
              <VehicleCard
                key={listing.id}
                listing={listing}
                saved={workspace.watchlist.some((item) => item.listingId === listing.id)}
                onSave={() =>
                  update((current) => ({
                    ...current,
                    watchlist: current.watchlist.some((item) => item.listingId === listing.id)
                      ? current.watchlist
                      : [...current.watchlist, { listingId: listing.id, notes: "", maxBid: purchasePrice(listing), favourite: false, savedAt: new Date().toISOString(), status: "watching" }],
                  }))
                }
              />
            ))}
          </div>
        </section>
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-medium">{agent?.name ?? "Agent"} matches</h2>
            <Link href="/desk/agents" className="text-sm text-[#3dd68c]">Configure agents</Link>
          </div>
          <div className="space-y-3">
            {matches.map((match) => (
              <Link key={match.listing.id} href={`/desk/vehicles/${match.listing.id}`} className="panel block p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{match.listing.year} {match.listing.make} {match.listing.model}</div>
                    <div className="text-xs text-[#9aa3b2]">{match.reasons[0]}</div>
                  </div>
                  <Badge tone="green">Score {match.score}</Badge>
                </div>
              </Link>
            ))}
            <div className="panel p-4 text-sm text-[#9aa3b2]">
              {saved.length} saved vehicles. Recurring agent searches use sample data only and are not live background jobs.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
