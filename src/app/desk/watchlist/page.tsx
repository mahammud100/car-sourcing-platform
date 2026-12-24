"use client";

import Link from "next/link";
import { Button, Empty, PageHeader, Select } from "@/components/ui";
import { gbp, hoursLabel } from "@/lib/format";
import { listingProfit, purchasePrice } from "@/lib/search";
import { workspaceListing } from "@/lib/listings";
import { useStore } from "@/lib/store";

export default function WatchlistPage() {
  const { workspace, update } = useStore();
  if (!workspace) return null;
  const rows = workspace.watchlist
    .map((item) => ({ item, listing: workspaceListing(workspace, item.listingId) }))
    .filter((row) => row.listing);

  return (
    <div>
      <PageHeader kicker="Watchlist" title="Saved opportunities" body="Notes, max bids, countdowns, and archive states. Price tracking is limited to sample data." />
      {rows.length === 0 ? (
        <Empty title="Watchlist is empty" body="Save vehicles from search or a vehicle profile." action={<Link href="/desk/search"><Button>Search vehicles</Button></Link>} />
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[#9aa3b2]">
              <tr>
                <th className="p-3">Vehicle</th>
                <th>Price</th>
                <th>Max bid</th>
                <th>Profit</th>
                <th>Close</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ item, listing }) => (
                <tr key={item.listingId} className="border-t border-[#2a2f3a]">
                  <td className="p-3">
                    <Link href={`/desk/vehicles/${listing!.id}`} className="font-medium hover:text-[#3dd68c]">
                      {listing!.year} {listing!.make} {listing!.model}
                    </Link>
                    <div className="text-xs text-[#9aa3b2]">{listing!.registration} · {item.notes || "No notes"}</div>
                  </td>
                  <td className="p-3">{gbp(purchasePrice(listing!))}</td>
                  <td className="p-3">{gbp(item.maxBid)}</td>
                  <td className="profit p-3">{gbp(listingProfit(listing!).grossProfit)}</td>
                  <td className="p-3">{hoursLabel(listing!.closesInHours)}</td>
                  <td className="p-3">
                    <Select
                      value={item.status}
                      onChange={(e) =>
                        update((current) => ({
                          ...current,
                          watchlist: current.watchlist.map((row) => row.listingId === item.listingId ? { ...row, status: e.target.value as typeof item.status } : row),
                        }))
                      }
                    >
                      <option value="watching">Watching</option>
                      <option value="purchased">Purchased</option>
                      <option value="unsuccessful">Unsuccessful</option>
                      <option value="archived">Archived</option>
                    </Select>
                  </td>
                  <td className="p-3">
                    <Button
                      variant="ghost"
                      onClick={() =>
                        update((current) => ({
                          ...current,
                          watchlist: current.watchlist.map((row) => row.listingId === item.listingId ? { ...row, favourite: !row.favourite } : row),
                        }))
                      }
                    >
                      {item.favourite ? "Unfavourite" : "Favourite"}
                    </Button>
                    <Button
                      variant="line"
                      onClick={() =>
                        update((current) => ({
                          ...current,
                          compareIds: [...current.compareIds.filter((id) => id !== listing!.id), listing!.id].slice(-3),
                        }))
                      }
                    >
                      Compare
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
