"use client";

import { useState } from "react";
import { Field, Input, PageHeader, Select } from "@/components/ui";
import { calculateProfit, defaultAssumptions, mergeAssumptions } from "@/lib/finance";
import type { ProfitAssumptions } from "@/lib/types";
import { gbp, pct } from "@/lib/format";
import { marketplaceById } from "@/lib/marketplaces";
import { workspaceListing, workspaceListings } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function CalculatorPage() {
  const { workspace, update } = useStore();
  const listings = workspaceListings(workspace);
  const [id, setId] = useState(listings[0]?.id ?? "");
  const listing = workspaceListing(workspace, id) ?? listings[0];
  const fees = listing ? marketplaceById(listing.sourceId)?.feeSchedule ?? null : null;
  const assumptions =
    listing && workspace
      ? mergeAssumptions(defaultAssumptions(listing, fees), workspace.profitOverrides[listing.id])
      : null;
  const result = assumptions ? calculateProfit(assumptions) : null;
  if (!workspace || !listing || !assumptions || !result) return null;

  function set<K extends keyof ProfitAssumptions>(key: K, value: ProfitAssumptions[K]) {
    update((current) => ({
      ...current,
      profitOverrides: {
        ...current.profitOverrides,
        [listing.id]: { ...current.profitOverrides[listing.id], [key]: value },
      },
    }));
  }

  const fields: [keyof typeof assumptions, string][] = [
    ["purchasePrice", "Purchase / bid"],
    ["buyerPremiumRate", "Buyer premium rate"],
    ["lotFee", "Lot fee"],
    ["internetFee", "Internet fee"],
    ["adminFee", "Admin"],
    ["transport", "Transport"],
    ["collection", "Collection"],
    ["storage", "Storage"],
    ["parts", "Parts"],
    ["labour", "Labour"],
    ["bodywork", "Bodywork"],
    ["paint", "Paint"],
    ["mot", "MOT"],
    ["valeting", "Valeting"],
    ["insurance", "Insurance"],
    ["other", "Other"],
    ["expectedResale", "Expected resale"],
    ["targetProfit", "Target profit"],
    ["contingency", "Contingency"],
    ["operatingCosts", "Operating costs"],
    ["taxRate", "Tax rate"],
    ["vatRate", "VAT rate"],
  ];

  return (
    <div>
      <PageHeader kicker="Calculator" title="Profit and maximum bid" body="Transparent formulas. Missing VAT, fees, or tax stay blank rather than assumed." />
      <div className="mb-4 max-w-md">
        <Select value={listing.id} onChange={(e) => setId(e.target.value)}>
          {listings.slice(0, 80).map((item) => (
            <option key={item.id} value={item.id}>{item.year} {item.make} {item.model} · {item.registration}</option>
          ))}
        </Select>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <div className="panel grid gap-3 p-4 md:grid-cols-2">
          {fields.map(([key, label]) => (
            <Field key={key} label={label}>
              <Input
                type="number"
                step="0.01"
                value={(assumptions[key] as number | null) ?? ""}
                onChange={(e) => set(key, (e.target.value === "" ? null : Number(e.target.value)) as never)}
              />
            </Field>
          ))}
          <Field label="VAT applicable">
            <Select
              value={assumptions.vatApplicable === null ? "" : assumptions.vatApplicable ? "yes" : "no"}
              onChange={(e) => set("vatApplicable", e.target.value === "" ? null : e.target.value === "yes")}
            >
              <option value="">Unknown</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </Select>
          </Field>
        </div>
        <div className="panel space-y-3 p-4">
          <div>Buyer premium {gbp(result.buyerPremium)}</div>
          <div>VAT on fees {gbp(result.vatOnFees)}</div>
          <div>Total acquisition {gbp(result.totalAcquisition)}</div>
          <div>Gross profit <span className="profit">{gbp(result.grossProfit)}</span></div>
          <div>Net profit {gbp(result.netProfit)}</div>
          <div>Margin {pct(result.margin)}</div>
          <div>ROI {pct(result.roi)}</div>
          <div>Break-even {gbp(result.breakEven)}</div>
          <div className="text-xl">Max recommended bid {gbp(result.maxRecommendedBid)}</div>
          {result.missingAssumptions.length ? (
            <p className="text-sm text-[#e0b15a]">Missing assumptions: {result.missingAssumptions.join(", ")}</p>
          ) : null}
          <ul className="space-y-1 text-xs text-[#9aa3b2]">
            {result.formulas.map((formula) => <li key={formula}>{formula}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
