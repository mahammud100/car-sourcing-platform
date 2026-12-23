"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge, Button, Field, Input, PageHeader, Select } from "@/components/ui";
import { matchAgent } from "@/lib/agents";
import { gbp } from "@/lib/format";
import { workspaceListings } from "@/lib/listings";
import { marketplaces } from "@/lib/marketplaces";
import { useStore } from "@/lib/store";
import type { AgentRules } from "@/lib/types";

export default function AgentsPage() {
  const { workspace, update } = useStore();
  const listings = workspaceListings(workspace);
  const [selected, setSelected] = useState<string | null>(null);
  if (!workspace) return null;
  const agent = workspace.agents.find((item) => item.id === selected) ?? workspace.agents[0];
  const matches = agent ? matchAgent(agent, listings) : [];

  function save(next: AgentRules) {
    update((current) => ({
      ...current,
      agents: current.agents.map((item) => (item.id === next.id ? next : item)),
    }));
  }

  return (
    <div>
      <PageHeader
        kicker="AI sourcing agents"
        title="Independent buying rules"
        body="Agents rank stored demo listings by opportunity score. Recurring searches are simulated and do not run as live background jobs."
        actions={
          <Button
            onClick={() =>
              update((current) => ({
                ...current,
                agents: [
                  ...current.agents,
                  {
                    ...current.agents[0]!,
                    id: `agent-${Date.now()}`,
                    name: "New agent",
                    status: "paused",
                  },
                ],
              }))
            }
          >
            Add agent
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          {workspace.agents.map((item) => (
            <button key={item.id} onClick={() => setSelected(item.id)} className={`panel w-full p-4 text-left ${agent?.id === item.id ? "border-[#3dd68c]" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="font-medium">{item.name}</div>
                <Badge tone={item.status === "active" ? "green" : "amber"}>{item.status}</Badge>
              </div>
              <div className="mt-1 text-xs text-[#9aa3b2]">{item.makes.join(", ") || "Any make"}</div>
            </button>
          ))}
        </div>
        {agent ? (
          <div className="space-y-4">
            <div className="panel grid gap-3 p-4 md:grid-cols-2">
              <Field label="Name"><Input value={agent.name} onChange={(e) => save({ ...agent, name: e.target.value })} /></Field>
              <Field label="Status">
                <Select value={agent.status} onChange={(e) => save({ ...agent, status: e.target.value as AgentRules["status"] })}>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                </Select>
              </Field>
              <Field label="Makes (comma separated)"><Input value={agent.makes.join(", ")} onChange={(e) => save({ ...agent, makes: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} /></Field>
              <Field label="Models"><Input value={agent.models.join(", ")} onChange={(e) => save({ ...agent, models: e.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} /></Field>
              <Field label="Year min"><Input type="number" value={agent.yearMin ?? ""} onChange={(e) => save({ ...agent, yearMin: Number(e.target.value) })} /></Field>
              <Field label="Year max"><Input type="number" value={agent.yearMax ?? ""} onChange={(e) => save({ ...agent, yearMax: Number(e.target.value) })} /></Field>
              <Field label="Max mileage"><Input type="number" value={agent.maxMileage ?? ""} onChange={(e) => save({ ...agent, maxMileage: Number(e.target.value) })} /></Field>
              <Field label="Max acquisition"><Input type="number" value={agent.maxAcquisition ?? ""} onChange={(e) => save({ ...agent, maxAcquisition: Number(e.target.value) })} /></Field>
              <Field label="Max total investment"><Input type="number" value={agent.maxTotalInvestment ?? ""} onChange={(e) => save({ ...agent, maxTotalInvestment: Number(e.target.value) })} /></Field>
              <Field label="Max repair"><Input type="number" value={agent.maxRepair ?? ""} onChange={(e) => save({ ...agent, maxRepair: Number(e.target.value) })} /></Field>
              <Field label="Min profit"><Input type="number" value={agent.minProfit ?? ""} onChange={(e) => save({ ...agent, minProfit: Number(e.target.value) })} /></Field>
              <Field label="Search frequency">
                <Select value={agent.searchFrequency} onChange={(e) => save({ ...agent, searchFrequency: e.target.value as AgentRules["searchFrequency"] })}>
                  <option value="manual">Manual</option>
                  <option value="hourly-demo">Hourly DEMO</option>
                  <option value="daily-demo">Daily DEMO</option>
                </Select>
              </Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={agent.acceptCategoryS} onChange={(e) => save({ ...agent, acceptCategoryS: e.target.checked })} /> Accept Category S</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={agent.acceptCategoryN} onChange={(e) => save({ ...agent, acceptCategoryN: e.target.checked })} /> Accept Category N</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={agent.notifications} onChange={(e) => save({ ...agent, notifications: e.target.checked })} /> Notifications</label>
              <div className="md:col-span-2 text-xs text-[#9aa3b2]">Preferred marketplaces: {agent.preferredMarketplaces.map((id) => marketplaces.find((item) => item.id === id)?.name).join(", ")}</div>
            </div>
            <div className="panel p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-medium">{matches.length} sample matches</h2>
                <Button
                  variant="line"
                  onClick={() =>
                    update((current) => ({
                      ...current,
                      notifications: [
                        {
                          id: `n-${Date.now()}`,
                          type: "new-match",
                          title: `${agent.name} DEMO search`,
                          body: `${matches.length} sample matches. This was a simulated recurring search, not a live marketplace poll.`,
                          read: false,
                          createdAt: new Date().toISOString(),
                        },
                        ...current.notifications,
                      ],
                    }))
                  }
                >
                  Run DEMO search
                </Button>
              </div>
              <div className="space-y-3">
                {matches.slice(0, 8).map((match) => (
                  <Link key={match.listing.id} href={`/desk/vehicles/${match.listing.id}`} className="block rounded-xl border border-[#2a2f3a] p-3">
                    <div className="flex items-center justify-between">
                      <div>{match.listing.year} {match.listing.make} {match.listing.model} · {gbp(match.profit.grossProfit)}</div>
                      <Badge tone="green">Score {match.score}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#9aa3b2]">{match.reasons.slice(0, 3).join(" ")}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
