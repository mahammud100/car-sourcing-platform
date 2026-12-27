import { startDemoSession } from "@/lib/demo-users";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";

export async function POST(request: Request) {
  let accountId = "";
  try {
    const body = (await request.json()) as { accountId?: unknown };
    accountId = typeof body.accountId === "string" ? body.accountId : "";
  } catch {
    return Response.json({ error: "That demo account was not recognised." }, { status: 400 });
  }

  const user = startDemoSession(accountId);
  if (!user) {
    return Response.json({ error: "That demo account was not recognised." }, { status: 401 });
  }

  const cookie = sessionCookieOptions(request);
  const response = Response.json({ user });
  response.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${createSessionToken(user.id)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${cookie.maxAge}${
      cookie.secure ? "; Secure" : ""
    }`,
  );
  return response;
}
