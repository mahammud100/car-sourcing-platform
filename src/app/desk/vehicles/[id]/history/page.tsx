"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, PageHeader } from "@/components/ui";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";
import type { Listing } from "@/lib/types";

interface HistoryField {
  label: string;
  value: string;
  kind: "verified" | "unavailable" | "sample";
  source: string;
}

interface HistoryReport {
  registration: string;
  checkedAt: string;
  verified: boolean;
  summary: string;
  fields: HistoryField[];
}

export default function HistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { workspace } = useStore();
  const localListing = workspaceListing(workspace, id);
  const [listing, setListing] = useState<Listing | undefined>(localListing);
  const [report, setReport] = useState<HistoryReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localListing) {
      setListing(localListing);
      return;
    }
    void fetch(`/api/listings/${id}`)
      .then((response) => response.json())
      .then((payload: { listing?: Listing }) => setListing(payload.listing))
      .catch(() => setListing(undefined));
  }, [id, localListing]);

  async function runCheck() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: id, registration: listing?.registration }),
      });
      const payload = (await response.json()) as { report?: HistoryReport; error?: string };
      if (!response.ok || !payload.report) {
        setError(payload.error ?? "The history check could not be completed.");
        return;
      }
      setReport(payload.report);
    } catch {
      setError("The history check could not be completed.");
    } finally {
      setLoading(false);
    }
  }

  if (!workspace) return null;
  if (!listing) return <PageHeader title="Vehicle not found" body="That listing is not in the current inventory." />;

  return (
    <div>
      <PageHeader
        kicker="Vehicle intelligence"
        title={`Car history check · ${listing.registration}`}
        body="Verified results appear only when an official or licensed provider is connected. Sample listing data is never shown as a verified history report."
        actions={
          <>
            <Link href={`/desk/vehicles/${listing.id}`}><Button variant="line">Back to vehicle</Button></Link>
            <Button onClick={() => void runCheck()} disabled={loading}>{loading ? "Checking…" : "Run history check"}</Button>
          </>
        }
      />
      {error ? <p className="mb-4 text-sm text-[#ef6b6b]">{error}</p> : null}
      {report ? (
        <div className="space-y-4">
          <div className="panel p-4 text-sm text-[#9aa3b2]">
            <div className="text-[#eef1f6]">{report.summary}</div>
            <div className="mt-2">Checked {new Date(report.checkedAt).toLocaleString("en-GB")} · {report.registration}</div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {report.fields.map((field) => (
              <div key={field.label} className="panel p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium">{field.label}</div>
                  <Badge tone={field.kind === "verified" ? "green" : "amber"}>{field.kind}</Badge>
                </div>
                <p className="mt-2 text-sm text-[#9aa3b2]">{field.value}</p>
                <p className="mt-2 text-xs text-[#6f7888]">{field.source}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="panel p-4 text-sm text-[#9aa3b2]">
          Run a check to request DVLA, MOT, and licensed history data for this registration. Until those providers are connected, finance, stolen, keeper, and write-off fields stay unavailable.
        </div>
      )}
    </div>
  );
}
