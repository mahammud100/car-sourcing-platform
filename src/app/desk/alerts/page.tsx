"use client";

import { Button, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function AlertsPage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;
  const prefs = workspace.alertPrefs;

  return (
    <div>
      <PageHeader kicker="Notification centre" title="In-app alerts" body="Email and push architecture is prepared. Delivery stays off until a provider is configured." />
      <div className="panel mb-6 grid gap-2 p-4 md:grid-cols-2">
        {(
          [
            ["endingSoon", "Ending soon"],
            ["newBids", "New bids"],
            ["priceChanges", "Price changes"],
            ["newMatches", "New matches"],
            ["profitability", "Profitability changes"],
            ["unavailable", "No longer available"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={prefs[key]}
              onChange={(e) => update((current) => ({ ...current, alertPrefs: { ...current.alertPrefs, [key]: e.target.checked } }))}
            />
            {label}
          </label>
        ))}
        <p className="md:col-span-2 text-xs text-[#9aa3b2]">Email prepared: {String(prefs.emailPrepared)} · Push prepared: {String(prefs.pushPrepared)}</p>
      </div>
      <div className="space-y-3">
        {workspace.notifications.map((item) => (
          <article key={item.id} className="panel flex items-start justify-between gap-3 p-4">
            <div>
              <div className="font-medium">{item.title}</div>
              <p className="text-sm text-[#9aa3b2]">{item.body}</p>
            </div>
            {!item.read ? (
              <Button
                variant="line"
                onClick={() =>
                  update((current) => ({
                    ...current,
                    notifications: current.notifications.map((row) => (row.id === item.id ? { ...row, read: true } : row)),
                  }))
                }
              >
                Mark read
              </Button>
            ) : (
              <span className="text-xs text-[#9aa3b2]">Read</span>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
