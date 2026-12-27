# Vantage — vehicle sourcing platform

Premium AI vehicle sourcing, auction, and trading intelligence demo.

The app runs without paid APIs. Sample listings, DEMO marketplace connections, and simulated bids are labelled in the UI. Marketplace passwords are never requested or stored.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo sign-in uses labelled accounts and does not store a working password in the site files:

- Owner: `mahad@demo.vantage`
- Isolated buyer: `alex@demo.vantage`

## Tests

```bash
npm test
```

## Data layer

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are unset, the desk uses a local demo store in the browser. Schema and row-level security live in `supabase/migrations`. See `docs/architecture.md` and `docs/integrations.md`.

## Brand

Temporary product name: **Vantage**. Change `src/lib/brand.ts` to rename.
