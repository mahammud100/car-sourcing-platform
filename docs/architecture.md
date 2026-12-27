# Architecture

Vantage is a Next.js App Router application with TypeScript and Tailwind.

## Demo data layer

The runnable demo uses:

- Seeded listings in `src/lib/catalog.ts` (120+ simulated vehicles)
- Marketplace adapters in `src/lib/marketplaces.ts`
- Browser workspace state keyed by demo user id
- Financial engine in `src/lib/finance.ts`

This keeps the product usable without Supabase or paid APIs.

## Switching to Supabase / Postgres

1. Create a Supabase project.
2. Apply `supabase/migrations/001_init.sql`.
3. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
4. Replace the local workspace adapter with server queries that honour `auth.uid()`.

The migration enables row-level security so one user cannot read another user's watchlist, bids, or stock.

## Services

| Service | Module |
| --- | --- |
| Marketplace connections | `src/lib/marketplaces.ts` |
| Search | `src/lib/search.ts` |
| Intelligence / valuation | `src/lib/valuation.ts` |
| Repair estimation | listing `repair` packs + vehicle profile adjustments |
| Profit / max bid | `src/lib/finance.ts` |
| Agents | `src/lib/agents.ts` |
| Assistant | `src/lib/assistant.ts` |
| Notifications | workspace alerts |
| Purchasing | `/desk/purchases` simulated workflow |
| User management | demo users + team roles |

## Security notes

- Demo sign-in uses labelled accounts. No working demo password is stored in the site files.
- Marketplace connect never asks for a third-party password.
- Uploads stay local in the demo; no paid vision API is called.
- Billing stays inactive unless `STRIPE_SECRET_KEY` is set.
