import { authenticate } from "@/lib/demo-users";

export async function POST(request: Request) {
  let email = "";
  let password = "";
  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    email = typeof body.email === "string" ? body.email : "";
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ error: "Those demo credentials were not recognised." }, { status: 400 });
  }

  const user = authenticate(email, password);
  if (!user) {
    return Response.json({ error: "Those demo credentials were not recognised." }, { status: 401 });
  }
  return Response.json({ user });
}
