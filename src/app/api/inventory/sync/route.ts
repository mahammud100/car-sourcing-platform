import { inventoryStats, syncLiveInventory } from "@/lib/inventory";

export async function POST() {
  const sync = await syncLiveInventory();
  const stats = await inventoryStats();
  return Response.json({ sync, stats });
}
