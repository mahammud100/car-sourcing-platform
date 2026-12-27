"use client";

import Link from "next/link";
import { gbp, hoursLabel, miles } from "@/lib/format";
import { listingProfit, listingRisk, purchasePrice } from "@/lib/search";
import { photoDisclaimer } from "@/lib/photos";
import type { Listing } from "@/lib/types";
import { Badge, Button } from "./ui";

export function VehicleCard({
  listing,
  onSave,
  onCompare,
  saved,
  compared,
}: {
  listing: Listing;
  onSave?: () => void;
  onCompare?: () => void;
  saved?: boolean;
  compared?: boolean;
}) {
  const profit = listingProfit(listing);
  const risk = listingRisk(listing);
  return (
    <article className="panel">
      <Link href={`/desk/vehicles/${listing.id}`} className="block">
        <div className="relative h-44 overflow-hidden bg-[#0b0d12]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={listing.photos[0]} alt="" className="h-full w-full object-cover opacity-90" />
          <div className="absolute left-3 top-3 flex gap-2">
            <span className="demo-chip">{listing.originLabel}</span>
            <Badge tone={listing.sourceKind === "auction" ? "blue" : "neutral"}>{listing.sourceName}</Badge>
          </div>
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href={`/desk/vehicles/${listing.id}`} className="text-base font-medium hover:text-[#3dd68c]">
              {listing.year} {listing.make} {listing.model}
            </Link>
            <div className="text-xs text-[#9aa3b2]">
              {listing.derivative} · {listing.registration} · {miles(listing.mileage)}
            </div>
          </div>
          <Badge tone={risk === "low" ? "green" : risk === "medium" ? "amber" : "red"}>{risk} risk</Badge>
        </div>
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <div className="text-[11px] text-[#9aa3b2]">Price</div>
            <div>{gbp(purchasePrice(listing))}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#9aa3b2]">Value</div>
            <div>{gbp(listing.marketValue)}</div>
          </div>
          <div>
            <div className="text-[11px] text-[#9aa3b2]">Profit</div>
            <div className={(profit.grossProfit ?? 0) >= 0 ? "profit" : "loss"}>{gbp(profit.grossProfit)}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#9aa3b2]">
          <span>{listing.location}</span>
          <span>·</span>
          <span>{listing.category === "clean" ? "Clean title" : `Category ${listing.category}`}</span>
          <span>·</span>
          <span>{hoursLabel(listing.closesInHours)}</span>
        </div>
        <p className="text-[11px] text-[#6f7888]">{photoDisclaimer}</p>
        <div className="flex flex-wrap gap-2">
          {onSave ? (
            <Button variant={saved ? "line" : "primary"} onClick={onSave}>
              {saved ? "Saved" : "Save"}
            </Button>
          ) : null}
          {onCompare ? (
            <Button variant="line" onClick={onCompare}>
              {compared ? "Compared" : "Compare"}
            </Button>
          ) : null}
          <Link href={`/desk/vehicles/${listing.id}`}>
            <Button variant="ghost">View listing</Button>
          </Link>
          <Link href={`/desk/vehicles/${listing.id}/history`}>
            <Button variant="line">Car history check</Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
