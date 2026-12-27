import "server-only";

import type { DemoUser } from "./types";

const demoUsers: DemoUser[] = [
  {
    id: "user-mahad",
    email: "mahad@demo.vantage",
    name: "mahad mohamed",
    role: "owner",
    plan: "professional",
  },
  {
    id: "user-alex",
    email: "alex@demo.vantage",
    name: "Alex Reid",
    role: "buyer",
    plan: "premium",
  },
];

export function getDemoUser(id: string): DemoUser | null {
  return demoUsers.find((item) => item.id === id) ?? null;
}

export function startDemoSession(accountId: string): DemoUser | null {
  return getDemoUser(accountId);
}

export function demoAccounts() {
  return demoUsers.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  }));
}
