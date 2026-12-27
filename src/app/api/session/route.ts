import { readSessionUser } from "@/lib/session";

export async function GET() {
  const user = await readSessionUser();
  if (!user) return Response.json({ user: null }, { status: 401 });
  return Response.json({ user });
}
