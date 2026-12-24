"use client";

import { Button, PageHeader, Stat } from "@/components/ui";
import { gbp } from "@/lib/format";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function InventoryPage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;
  const invested = workspace.inventory.reduce((sum, item) => sum + item.acquisitionCost + item.repairSpent, 0);
  const sold = workspace.inventory.filter((item) => item.status === "sold");
  const realised = sold.reduce((sum, item) => sum + ((item.salePrice ?? 0) - item.acquisitionCost - item.repairSpent), 0);

  function exportReport() {
    if (!workspace) return;
    const csv = ["id,status,acquisition,repair,sale", ...workspace.inventory.map((item) => [item.id, item.status, item.acquisitionCost, item.repairSpent, item.salePrice ?? ""].join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vantage-demo-inventory.csv";
    a.click();
  }

  return (
    <div>
      <PageHeader kicker="Dealer workspace" title="Inventory and P&L" body="Purchase history, repair budgets, suppliers, and exportable reports. Sample stock only." actions={<Button variant="line" onClick={exportReport}>Export report</Button>} />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Stat label="Vehicles" value={workspace.inventory.length} />
        <Stat label="Invested" value={gbp(invested)} />
        <Stat label="Realised P&L" value={gbp(realised)} />
      </div>
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="text-xs uppercase text-[#9aa3b2]">
            <tr><th className="p-3">Vehicle</th><th>Status</th><th>Acquisition</th><th>Repair budget</th><th>Spent</th><th>Supplier</th><th>Sale</th><th></th></tr>
          </thead>
          <tbody>
            {workspace.inventory.map((item) => {
              const listing = workspaceListing(workspace, item.listingId);
              return (
                <tr key={item.id} className="border-t border-[#2a2f3a]">
                  <td className="p-3">{listing ? `${listing.year} ${listing.make} ${listing.model}` : item.listingId}</td>
                  <td>{item.status}</td>
                  <td>{gbp(item.acquisitionCost)}</td>
                  <td>{gbp(item.repairBudget)}</td>
                  <td>{gbp(item.repairSpent)}</td>
                  <td>{item.supplier}</td>
                  <td>{gbp(item.salePrice)}</td>
                  <td className="p-3">
                    {item.status !== "sold" ? (
                      <Button
                        variant="line"
                        onClick={() =>
                          update((current) => ({
                            ...current,
                            inventory: current.inventory.map((row) =>
                              row.id === item.id ? { ...row, status: "sold", salePrice: row.acquisitionCost + row.repairSpent + 1600 } : row,
                            ),
                          }))
                        }
                      >
                        Record demo sale
                      </Button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
