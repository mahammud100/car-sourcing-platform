import { searchInventory, syncLiveInventory } from "@/lib/inventory";
import { emptyFilters } from "@/lib/search";
import type { SearchFilters } from "@/lib/types";

function numberParam(value: string | null) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET(request: Request) {
  await syncLiveInventory();
  const url = new URL(request.url);
  const filters: SearchFilters = {
    ...emptyFilters(),
    query: url.searchParams.get("query") ?? "",
    sources: url.searchParams.get("sources")?.split(",").filter(Boolean) ?? [],
    make: url.searchParams.get("make") ?? "",
    model: url.searchParams.get("model") ?? "",
    yearMin: numberParam(url.searchParams.get("yearMin")),
    yearMax: numberParam(url.searchParams.get("yearMax")),
    mileageMax: numberParam(url.searchParams.get("mileageMax")),
    priceMin: numberParam(url.searchParams.get("priceMin")),
    priceMax: numberParam(url.searchParams.get("priceMax")),
    fuel: url.searchParams.get("fuel") ?? "",
    transmission: url.searchParams.get("transmission") ?? "",
    sort: (url.searchParams.get("sort") as SearchFilters["sort"]) || "newest",
  };
  const page = numberParam(url.searchParams.get("page")) ?? 1;
  const pageSize = Math.min(numberParam(url.searchParams.get("pageSize")) ?? 24, 100);
  const result = await searchInventory(filters, page, pageSize);
  return Response.json(result);
}
