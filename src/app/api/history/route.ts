import { runHistoryCheck } from "@/lib/history/check";
import { getListing } from "@/lib/inventory";

export async function POST(request: Request) {
  const body = (await request.json()) as { listingId?: string; registration?: string };
  const listing = body.listingId ? await getListing(body.listingId) : null;
  const registration = (body.registration ?? listing?.registration ?? "").trim();
  if (!registration || registration === "Unavailable") {
    return Response.json({ error: "A registration is required for a history check." }, { status: 400 });
  }
  const report = await runHistoryCheck(registration, listing?.id);
  return Response.json({ report, listing });
}
