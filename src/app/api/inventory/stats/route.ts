import { inventoryStats, syncLiveInventory } from "@/lib/inventory";

export async function GET() {
  const sync = await syncLiveInventory();
  const stats = await inventoryStats();
  return Response.json({ ...stats, sync });
}
