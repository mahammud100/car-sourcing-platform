"use client";

import { Button, Empty, PageHeader } from "@/components/ui";
import { gbp } from "@/lib/format";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";
import type { PurchaseStage } from "@/lib/types";
import { safeHttpUrl } from "@/lib/safe-url";

const stages: PurchaseStage[] = [
  "discovery",
  "assessment",
  "financial-approval",
  "bidding-preparation",
  "purchase-route",
  "collection",
  "repairs",
  "resale",
];

export default function PurchasesPage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;

  return (
    <div>
      <PageHeader kicker="Purchasing" title="Collection, repairs, and resale" body="Demo bidding is simulated. Live bids would need explicit confirmation, account authorisation, and marketplace rules." />
      {workspace.purchases.length === 0 ? (
        <Empty title="No purchase workflows" body="Prepare a simulated bid from a vehicle profile." />
      ) : (
        <div className="space-y-4">
          {workspace.purchases.map((purchase) => {
            const listing = workspaceListing(workspace, purchase.listingId);
            const index = stages.indexOf(purchase.stage);
            return (
              <article key={purchase.id} className="panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{listing ? `${listing.year} ${listing.make} ${listing.model}` : purchase.listingId}</div>
                    <div className="text-xs text-[#9aa3b2]">Simulated bid {gbp(purchase.simulatedBid)} · Actual acquisition {gbp(purchase.actualAcquisition)}</div>
                  </div>
                  <Button
                    variant="line"
                    disabled={index >= stages.length - 1}
                    onClick={() =>
                      update((current) => ({
                        ...current,
                        purchases: current.purchases.map((item) =>
                          item.id === purchase.id
                            ? {
                                ...item,
                                stage: stages[index + 1]!,
                                timeline: [...item.timeline, { at: new Date().toISOString(), stage: stages[index + 1]!, note: "Advanced in demo workflow" }],
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    Advance stage
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {stages.map((stage) => (
                    <span key={stage} className={`rounded-full px-2 py-1 text-[11px] ${stage === purchase.stage ? "bg-[#3dd68c] text-[#062214]" : "border border-[#2a2f3a] text-[#9aa3b2]"}`}>
                      {stage}
                    </span>
                  ))}
                </div>
                <ol className="mt-3 space-y-1 text-sm text-[#9aa3b2]">
                  {purchase.timeline.map((event) => (
                    <li key={event.at + event.note}>{event.stage}: {event.note}</li>
                  ))}
                </ol>
                {listing && safeHttpUrl(listing.originalUrl) ? (
                  <a className="mt-3 inline-block text-sm text-[#3dd68c]" href={safeHttpUrl(listing.originalUrl)!} target="_blank" rel="noreferrer">
                    Purchase route to original listing
                  </a>
                ) : listing ? (
                  <p className="mt-3 text-sm text-[#9aa3b2]">Original listing link unavailable</p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
