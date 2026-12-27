"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { marketplaces } from "@/lib/marketplaces";
import { useStore } from "@/lib/store";
import type { Listing } from "@/lib/types";
import { photosFor } from "@/lib/photos";
import { safeHttpUrl } from "@/lib/safe-url";

export default function ConnectionsPage() {
  const { workspace, update } = useStore();
  const [url, setUrl] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [manual, setManual] = useState("2019 BMW 3 Series");
  const [live, setLive] = useState<{ genuineActive: number; sampleActive: number; sources: { id: string; name: string; state: string; detail: string }[] } | null>(null);
  useEffect(() => {
    void fetch("/api/inventory/stats")
      .then((response) => response.json())
      .then((payload) => setLive(payload))
      .catch(() => setLive(null));
  }, []);
  if (!workspace) return null;

  function importUrl() {
    const safeUrl = safeHttpUrl(url);
    if (!safeUrl) {
      setUrlError("Enter a full http or https listing URL.");
      return;
    }
    setUrlError(null);
    const listing: Listing = {
      ...workspaceListingsFallback(),
      id: `imp-${crypto.randomUUID()}`,
      originalUrl: safeUrl,
      originLabel: "User-submitted URL · simulated enrichment",
      description: `Imported from ${safeUrl}. Enrichment uses demo estimates, not a live scrape.`,
    };
    update((current) => ({
      ...current,
      importedListings: [listing, ...current.importedListings],
      activity: [{ id: `act-${Date.now()}`, actor: "demo user", action: "import-url", detail: safeUrl, at: new Date().toISOString() }, ...current.activity],
    }));
    setUrl("");
  }

  function workspaceListingsFallback(): Listing {
    return {
      id: "tmp",
      sourceId: "motors",
      sourceName: "User import",
      sourceKind: "classified",
      origin: "simulated",
      originLabel: "User-submitted URL",
      originalUrl: safeHttpUrl(url) ?? "https://example.invalid/import",
      registration: "IMP0 RT1",
      vin: null,
      make: "Imported",
      model: manual,
      derivative: "Manual import",
      year: 2019,
      mileage: 60000,
      engineSize: 2,
      engineLabel: "2.0L",
      transmission: "Automatic",
      fuel: "Diesel",
      bodyType: "Saloon",
      colour: "Unknown",
      location: "London",
      region: "Greater London",
      lat: 51.5074,
      lng: -0.1278,
      category: "unknown",
      mechanicalFaults: false,
      accidentDamage: false,
      sellerType: "private",
      sellerName: null,
      auctionStatus: "classified",
      currentBid: null,
      buyNow: null,
      askingPrice: 6500,
      closesInHours: null,
      damageSummary: "Not inspected",
      description: "",
      photos: photosFor("BMW", "Saloon", false),
      motExpiry: null,
      taxStatus: "Unknown",
      motHistory: [],
      mileageHistory: [],
      writeOff: { recorded: false, category: "unknown", kind: "unavailable", detail: "History unavailable until a licensed check is run." },
      financeCheck: { status: "unavailable", reason: "Licensed finance check required." },
      stolenCheck: { status: "unavailable", reason: "Licensed stolen check required." },
      recalls: { status: "unavailable", items: [] },
      warningSigns: ["Imported listing has not been verified"],
      marketValue: 9000,
      comparables: [],
      repair: { items: [], optimistic: 0, expected: 300, worstCase: 800, notes: "Manual import placeholder", kind: "ai-assessment" },
      duplicateGroup: null,
      listedAt: new Date().toISOString(),
    };
  }

  return (
    <div>
      <PageHeader
        kicker="Marketplace connection centre"
        title="Sources and permissions"
        body="Live inventory uses official APIs only. Sample DEMO connections stay labelled. Third-party passwords are never requested."
      />
      <div className="panel mb-6 space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-medium">Live inventory</div>
            <p className="text-sm text-[#9aa3b2]">
              {live ? `${live.genuineActive} genuine active listings · ${live.sampleActive} labelled sample listings` : "Checking stored inventory…"}
            </p>
          </div>
          <Button
            variant="line"
            onClick={() =>
              void fetch("/api/inventory/sync", { method: "POST" })
                .then((response) => response.json())
                .then((payload) => setLive(payload.stats ?? payload))
            }
          >
            Sync live sources
          </Button>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {(live?.sources ?? []).map((source) => (
            <div key={source.id} className="rounded-xl border border-[#2a2f3a] p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span>{source.name}</span>
                <span className="text-xs uppercase tracking-wide text-[#9aa3b2]">{source.state}</span>
              </div>
              <p className="mt-1 text-xs text-[#9aa3b2]">{source.detail}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <div className="panel space-y-3 p-4">
          <h2 className="font-medium">User-submitted URL</h2>
          <Field label="Original listing URL"><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." /></Field>
          {urlError ? <p className="text-sm text-[#ef6b6b]">{urlError}</p> : null}
          <Button onClick={importUrl}>Import URL</Button>
        </div>
        <div className="panel space-y-3 p-4">
          <h2 className="font-medium">Manual import</h2>
          <Field label="Vehicle title"><Textarea value={manual} onChange={(e) => setManual(e.target.value)} /></Field>
          <Button variant="line" onClick={importUrl}>Create manual listing</Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {marketplaces.map((market) => {
          const state = workspace.connections.find((item) => item.marketplaceId === market.id);
          return (
            <article key={market.id} className="panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-medium">{market.name}</div>
                  <div className="text-xs text-[#9aa3b2]">{market.kind} · {market.mode}</div>
                </div>
                <Badge tone={state?.status === "demo" ? "green" : state?.status === "pending-agreement" ? "amber" : "neutral"}>
                  {state?.status === "demo" ? "DEMO connected" : state?.status}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-[#9aa3b2]">{market.notes}</p>
              <div className="mt-3 text-xs text-[#c5ccd8]">Capabilities: {market.capabilities.join(", ")}</div>
              <div className="mt-1 text-xs text-[#c5ccd8]">Permissions: {market.permissions.join(", ")}</div>
              <div className="mt-1 text-xs text-[#9aa3b2]">Last sync: {state?.lastSync ?? "Never"}</div>
              <div className="mt-1 text-xs text-[#9aa3b2]">Health: {state?.health}</div>
              <div className="mt-1 text-xs text-[#9aa3b2]">{state?.authorisedDetails ?? "No authorised account"}</div>
              {state?.demoAccountLabel ? <div className="mt-2 demo-chip">{state.demoAccountLabel}</div> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {state?.status === "demo" ? (
                  <Button
                    variant="danger"
                    onClick={() =>
                      update((current) => ({
                        ...current,
                        connections: current.connections.map((item) =>
                          item.marketplaceId === market.id
                            ? { ...item, status: "disconnected", demoAccountLabel: null, authorisedDetails: null, lastSync: null, health: "unknown", syncEnabled: false }
                            : item,
                        ),
                      }))
                    }
                  >
                    Disconnect DEMO
                  </Button>
                ) : (
                  <Button
                    onClick={() =>
                      update((current) => ({
                        ...current,
                        connections: current.connections.map((item) =>
                          item.marketplaceId === market.id
                            ? {
                                ...item,
                                status: "demo",
                                demoAccountLabel: `DEMO ${market.name} sample account`,
                                authorisedDetails: "Sample DEMO identity only. No live credentials stored.",
                                lastSync: new Date().toISOString(),
                                health: "demo-ok",
                                syncEnabled: true,
                              }
                            : item,
                        ),
                      }))
                    }
                  >
                    Enable DEMO account
                  </Button>
                )}
                <Button
                  variant="line"
                  onClick={() =>
                    update((current) => ({
                      ...current,
                      connections: current.connections.map((item) =>
                        item.marketplaceId === market.id ? { ...item, syncEnabled: !item.syncEnabled, lastSync: new Date().toISOString() } : item,
                      ),
                    }))
                  }
                >
                  {state?.syncEnabled ? "Pause sync" : "Enable sync"}
                </Button>
              </div>
              {market.mode !== "unsupported" ? (
                <p className="mt-3 text-xs text-[#e0b15a]">Live connection requires official credentials and a commercial agreement. This button only enables a labelled DEMO account.</p>
              ) : (
                <p className="mt-3 text-xs text-[#9aa3b2]">No supported integration. Use public listing discovery, user-submitted URLs, manual import, or original listing links.</p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
