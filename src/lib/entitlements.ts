import type { PlanId } from "./types";

export const plans: {
  id: PlanId;
  name: string;
  price: string;
  features: string[];
  limits: { agents: number; watchlist: number; seats: number };
}[] = [
  {
    id: "free",
    name: "Free",
    price: "£0",
    features: ["Unified demo search", "3 saved vehicles", "1 sourcing agent"],
    limits: { agents: 1, watchlist: 3, seats: 1 },
  },
  {
    id: "premium",
    name: "Premium",
    price: "£49 / month",
    features: ["Unlimited demo search", "Watchlist alerts", "Profit calculator"],
    limits: { agents: 5, watchlist: 50, seats: 2 },
  },
  {
    id: "professional",
    name: "Professional",
    price: "£129 / month",
    features: ["Dealer workspace", "Team roles", "Exportable reports"],
    limits: { agents: 20, watchlist: 250, seats: 8 },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    features: ["SSO-ready architecture", "Dedicated integrations", "Audit export"],
    limits: { agents: 100, watchlist: 2000, seats: 50 },
  },
];

export function planById(id: PlanId) {
  return plans.find((plan) => plan.id === id)!;
}

export const billingActive = Boolean(process.env.STRIPE_SECRET_KEY);
