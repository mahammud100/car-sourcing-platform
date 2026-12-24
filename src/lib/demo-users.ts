import "server-only";

import type { DemoUser } from "./types";

const demoUsers: (DemoUser & { password: string })[] = [
  {
    id: "user-mahad",
    email: "mahad@demo.vantage",
    name: "mahad mohamed",
    role: "owner",
    plan: "professional",
    password: "demo",
  },
  {
    id: "user-alex",
    email: "alex@demo.vantage",
    name: "Alex Reid",
    role: "buyer",
    plan: "premium",
    password: "demo",
  },
];

export function getDemoUser(id: string): DemoUser | null {
  const user = demoUsers.find((item) => item.id === id);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    plan: user.plan,
  };
}

export function authenticate(email: string, password: string): DemoUser | null {
  const user = demoUsers.find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
  );
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    plan: user.plan,
  };
}

export function demoLoginHints() {
  return demoUsers.map((user) => ({
    email: user.email,
    password: user.password,
    role: user.role,
  }));
}
