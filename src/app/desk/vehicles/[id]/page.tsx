"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { gbp, hoursLabel, miles, pct } from "@/lib/format";
import { defaultAssumptions, calculateProfit, mergeAssumptions, scenarioResale } from "@/lib/finance";
import { marketplaceById } from "@/lib/marketplaces";
import { photoDisclaimer } from "@/lib/photos";
import { listingRisk } from "@/lib/search";
import { summariseValuation } from "@/lib/valuation";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";
import { safeHttpUrl } from "@/lib/safe-url";
import type { Listing } from "@/lib/types";

export default function VehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { workspace, update } = useStore();
  const localListing = workspaceListing(workspace, id);
  const [remoteListing, setRemoteListing] = useState<Listing | null>(null);
  const listing = localListing ?? remoteListing ?? undefined;
  const [scenario, setScenario] = useState<"cautious" | "expected" | "strong">("expected");
  const [uploadNote, setUploadNote] = useState("");

  useEffect(() => {
    if (localListing) return;
    void fetch(`/api/listings/${id}`)
      .then((response) => response.json())
      .then((payload: { listing?: Listing }) => setRemoteListing(payload.listing ?? null))
      .catch(() => setRemoteListing(null));
  }, [id, localListing]);

  const valuation = listing ? summariseValuation(listing) : null;
  const fees = listing ? marketplaceById(listing.sourceId)?.feeSchedule ?? null : null;
  const assumptions = (() => {
    if (!listing || !workspace) return null;
    const base = defaultAssumptions(listing, fees);
    const merged = mergeAssumptions(base, workspace.profitOverrides[listing.id]);
    return { ...merged, expectedResale: scenarioResale(merged.expectedResale ?? listing.marketValue, scenario) };
  })();
  const profit = assumptions ? calculateProfit(assumptions) : null;

  if (!workspace) return null;
  if (!listing || !valuation || !profit || !assumptions) {
    return <PageHeader title="Vehicle not found" body="That listing is not in this demo catalogue." />;
  }

  const saved = workspace.watchlist.find((item) => item.listingId === listing.id);
  const repairExpected = workspace.repairOverrides[listing.id]?.expected ?? listing.repair.expected;

  return (
    <div>
      <PageHeader
        kicker={listing.sourceName}
        title={`${listing.year} ${listing.make} ${listing.model}`}
        body={`${listing.derivative} · ${listing.registration} · ${listing.originLabel}`}
        actions={
          <>
            <Button
              onClick={() =>
                update((current) => ({
                  ...current,
                  watchlist: saved
                    ? current.watchlist.filter((item) => item.listingId !== listing.id)
                    : [...current.watchlist, { listingId: listing.id, notes: "", maxBid: profit.maxRecommendedBid, favourite: false, savedAt: new Date().toISOString(), status: "watching" }],
                }))
              }
            >
              {saved ? "Remove from watchlist" : "Save to watchlist"}
            </Button>
            <Link href="/desk/calculator"><Button variant="line">Open calculator</Button></Link>
            <Link href={`/desk/vehicles/${listing.id}/history`}><Button>Car history check</Button></Link>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4">
          <div className="panel overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.photos[0]} alt="" className="h-80 w-full object-cover" />
            <div className="flex gap-2 overflow-x-auto p-3">
              {listing.photos.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={photo} src={photo} alt="" className="h-16 w-24 rounded-lg object-cover" />
              ))}
            </div>
            <p className="px-4 pb-4 text-xs text-[#6f7888]">{photoDisclaimer}</p>
          </div>
          <div className="panel grid gap-3 p-4 md:grid-cols-3">
            {[
              ["Registration", listing.registration],
              ["VIN", listing.vin ?? "Unavailable"],
              ["Mileage", miles(listing.mileage)],
              ["Engine", listing.engineLabel],
              ["Transmission", listing.transmission],
              ["Fuel", listing.fuel],
              ["MOT", listing.motExpiry ?? "Unknown"],
              ["Tax", listing.taxStatus],
              ["Seller", listing.sellerName ?? "Private seller — name withheld"],
              ["Location", listing.location],
              ["Current bid", gbp(listing.currentBid)],
              ["Buy now", gbp(listing.buyNow)],
              ["Closing", hoursLabel(listing.closesInHours)],
              ["Category", listing.category === "clean" ? "Clean" : listing.category],
              ["Risk", listingRisk(listing)],
            ].map(([label, value]) => (
              <div key={label}>
                <div className="text-[11px] uppercase tracking-wide text-[#9aa3b2]">{label}</div>
                <div>{value}</div>
              </div>
            ))}
          </div>
          <div className="panel p-4">
            <h2 className="font-medium">Damage and description</h2>
            <p className="mt-2 text-sm text-[#9aa3b2]">{listing.damageSummary}</p>
            <p className="mt-2 text-sm">{listing.description}</p>
            {safeHttpUrl(listing.originalUrl) ? (
              <a className="mt-3 inline-block text-sm text-[#3dd68c]" href={safeHttpUrl(listing.originalUrl)!} target="_blank" rel="noreferrer">
                Original listing link (demo placeholder)
              </a>
            ) : (
              <p className="mt-3 text-sm text-[#9aa3b2]">Original listing link unavailable</p>
            )}
          </div>
          <div className="panel p-4">
            <h2 className="font-medium">Intelligence report</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <Badge tone="amber">Sample MOT history</Badge>
                <ul className="mt-2 space-y-2 text-sm">
                  {listing.motHistory.map((event) => (
                    <li key={event.date}>
                      {event.date} · {event.result} · {miles(event.mileage)}
                      {event.advisories[0] ? ` · ${event.advisories[0]}` : ""}
                      {event.failures[0] ? ` · ${event.failures[0]}` : ""}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-[#9aa3b2]">Official DVSA MOT data is used only where authorised. These records are sample extracts.</p>
              </div>
              <div className="space-y-2 text-sm">
                <div><Badge>Write-off</Badge> {listing.writeOff.detail}</div>
                <div><Badge tone="red">Finance</Badge> {listing.financeCheck.reason}</div>
                <div><Badge tone="red">Stolen</Badge> {listing.stolenCheck.reason}</div>
                <div><Badge tone="amber">Recalls</Badge> {listing.recalls.items[0] ?? "No sample recall recorded"}</div>
                <div>Warning signs: {listing.warningSigns.join("; ") || "None recorded"}</div>
              </div>
            </div>
          </div>
        </section>
        <section className="space-y-4">
          <div className="panel p-4">
            <h2 className="font-medium">Seeded valuation</h2>
            <p className="mt-1 text-xs text-[#9aa3b2]">{valuation.note}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>Lowest {gbp(valuation.lowest)}</div>
              <div>Average {gbp(valuation.average)}</div>
              <div>Median {gbp(valuation.median)}</div>
              <div>Highest {gbp(valuation.highest)}</div>
              <div>Resale {gbp(valuation.resaleLow)} – {gbp(valuation.resaleHigh)}</div>
              <div>Confidence {pct(valuation.confidence)} · {valuation.count} comps</div>
            </div>
          </div>
          <div className="panel p-4">
            <h2 className="font-medium">Repair estimate</h2>
            <p className="mt-1 text-xs text-[#9aa3b2]">{listing.repair.notes}</p>
            <table className="mt-3 w-full text-left text-xs">
              <thead className="text-[#9aa3b2]"><tr><th>Component</th><th>Action</th><th>Cost</th><th>Conf.</th></tr></thead>
              <tbody>
                {listing.repair.items.map((item) => (
                  <tr key={item.component} className="border-t border-[#2a2f3a]">
                    <td className="py-2">{item.component}<div className="text-[#9aa3b2]">{item.suspectedDamage}</div></td>
                    <td>{item.action}</td>
                    <td>{gbp(item.parts + item.labour + item.paint)}</td>
                    <td>{pct(item.confidence)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-sm">Optimistic {gbp(listing.repair.optimistic)} · Expected {gbp(repairExpected)} · Worst {gbp(listing.repair.worstCase)}</div>
            <Field label="Manual expected repair adjustment">
              <Input
                type="number"
                value={repairExpected}
                onChange={(e) =>
                  update((current) => ({
                    ...current,
                    repairOverrides: { ...current.repairOverrides, [listing.id]: { expected: Number(e.target.value) } },
                    profitOverrides: {
                      ...current.profitOverrides,
                      [listing.id]: { ...current.profitOverrides[listing.id], parts: Number(e.target.value) },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Upload photos, reports, or video for later analysis">
              <Input type="file" multiple onChange={(e) => setUploadNote(`${e.target.files?.length ?? 0} file(s) queued locally. No paid vision API is called.`)} />
            </Field>
            {uploadNote ? <p className="text-xs text-[#9aa3b2]">{uploadNote}</p> : null}
          </div>
          <div className="panel space-y-3 p-4">
            <h2 className="font-medium">Profit and maximum bid</h2>
            <div className="flex gap-2">
              {(["cautious", "expected", "strong"] as const).map((item) => (
                <Button key={item} variant={scenario === item ? "primary" : "line"} onClick={() => setScenario(item)}>{item}</Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>Purchase {gbp(assumptions.purchasePrice)}</div>
              <div>Acquisition {gbp(profit.totalAcquisition)}</div>
              <div>Gross profit <span className="profit">{gbp(profit.grossProfit)}</span></div>
              <div>ROI {pct(profit.roi)}</div>
              <div>Break-even {gbp(profit.breakEven)}</div>
              <div>Max bid {gbp(profit.maxRecommendedBid)}</div>
            </div>
            <Field label="Target profit">
              <Input
                type="number"
                value={assumptions.targetProfit ?? ""}
                onChange={(e) =>
                  update((current) => ({
                    ...current,
                    profitOverrides: { ...current.profitOverrides, [listing.id]: { ...current.profitOverrides[listing.id], targetProfit: Number(e.target.value) } },
                  }))
                }
              />
            </Field>
            <p className="text-xs text-[#9aa3b2]">Fees use the DEMO schedule for {listing.sourceName}. VAT, operating costs, and tax stay unset until supplied. Net profit: {gbp(profit.netProfit)}.</p>
            <Button
              variant="line"
              onClick={() =>
                update((current) => ({
                  ...current,
                  purchases: [
                    {
                      id: `pur-${Date.now()}`,
                      listingId: listing.id,
                      stage: "bidding-preparation",
                      simulatedBid: profit.maxRecommendedBid,
                      actualAcquisition: null,
                      timeline: [{ at: new Date().toISOString(), stage: "bidding-preparation", note: "Simulated bid prepared. No live bid placed." }],
                    },
                    ...current.purchases,
                  ],
                  activity: [{ id: `act-${Date.now()}`, actor: "demo user", action: "simulate-bid", detail: `Prepared simulated bid on ${listing.registration}`, at: new Date().toISOString() }, ...current.activity],
                }))
              }
            >
              Prepare simulated bid
            </Button>
          </div>
          {saved ? (
            <div className="panel p-4">
              <Field label="Watchlist notes">
                <Textarea
                  value={saved.notes}
                  onChange={(e) =>
                    update((current) => ({
                      ...current,
                      watchlist: current.watchlist.map((item) => item.listingId === listing.id ? { ...item, notes: e.target.value } : item),
                    }))
                  }
                />
              </Field>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
