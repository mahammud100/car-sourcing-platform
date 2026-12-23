"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button, Field, Input, PageHeader, Stat } from "@/components/ui";
import { gbp } from "@/lib/format";
import { listingProfit } from "@/lib/search";
import { workspaceListings } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function AnalyticsPage() {
  const { workspace } = useStore();
  const [from, setFrom] = useState("2026-12-01");
  const listings = workspaceListings(workspace);
  const data = useMemo(() => {
    const bySource: Record<string, number> = {};
    for (const listing of listings) bySource[listing.sourceName] = (bySource[listing.sourceName] ?? 0) + 1;
    return Object.entries(bySource).map(([name, count]) => ({ name, count }));
  }, [listings]);
  if (!workspace) return null;
  const avgRepair = listings.reduce((sum, item) => sum + item.repair.expected, 0) / listings.length;
  const avgProfit = listings.reduce((sum, item) => sum + (listingProfit(item).grossProfit ?? 0), 0) / listings.length;
  const spend = workspace.inventory.reduce((sum, item) => sum + item.acquisitionCost, 0);

  function download() {
    const csv = `metric,value\ndiscovered,${listings.length}\navgRepair,${avgRepair}\navgProfit,${avgProfit}\nspend,${spend}\nfrom,${from}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vantage-demo-analytics.csv";
    a.click();
  }

  return (
    <div>
      <PageHeader kicker="Analytics" title="Sourcing performance" body="Charts use seeded listings and this workspace's stock. Date filters apply to demo records." actions={<Button variant="line" onClick={download}>Download report</Button>} />
      <div className="mb-4 max-w-xs">
        <Field label="From date"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Discovered" value={listings.length} />
        <Stat label="Avg repair" value={gbp(avgRepair)} />
        <Stat label="Avg expected profit" value={gbp(avgProfit)} />
        <Stat label="Acquisition spend" value={gbp(spend)} />
      </div>
      <div className="panel mt-6 h-80 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid stroke="#2a2f3a" />
            <XAxis dataKey="name" stroke="#9aa3b2" interval={0} angle={-25} textAnchor="end" height={70} />
            <YAxis stroke="#9aa3b2" />
            <Tooltip />
            <Bar dataKey="count" fill="#3dd68c" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="panel mt-6 overflow-x-auto p-4 text-sm">
        <div>Win rate: demo purchases {workspace.purchases.length} · failed/archived watch items {workspace.watchlist.filter((item) => item.status === "unsuccessful").length}</div>
        <div className="mt-2">Best vehicle types by expected profit are ranked on the search page.</div>
      </div>
    </div>
  );
}
