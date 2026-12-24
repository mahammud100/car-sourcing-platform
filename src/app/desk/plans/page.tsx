"use client";

import { Badge, Button, PageHeader } from "@/components/ui";
import { billingActive, plans } from "@/lib/entitlements";
import { dataLayerMode } from "@/lib/supabase";
import { useStore } from "@/lib/store";

export default function PlansPage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;
  return (
    <div>
      <PageHeader
        kicker="Subscriptions"
        title="Plans and entitlements"
        body={billingActive ? "Billing provider detected." : "Paid billing is inactive. Plan changes in this demo only update entitlements locally."}
      />
      <p className="mb-4 text-sm text-[#9aa3b2]">Data layer: {dataLayerMode()}. Supabase stays unused until environment variables are set.</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <article key={plan.id} className="panel p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">{plan.name}</h2>
              {workspace.plan === plan.id ? <Badge tone="green">Current</Badge> : null}
            </div>
            <div className="mt-2 text-2xl">{plan.price}</div>
            <ul className="mt-3 space-y-1 text-sm text-[#9aa3b2]">
              {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <Button className="mt-4" variant="line" onClick={() => update((current) => ({ ...current, plan: plan.id }))}>
              Use {plan.name} in demo
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
