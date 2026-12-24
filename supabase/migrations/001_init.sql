-- Vantage schema. Apply in Supabase/Postgres when leaving the local demo layer.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('owner', 'buyer', 'analyst', 'viewer')),
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists marketplace_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  marketplace_id text not null,
  status text not null,
  demo boolean not null default true,
  last_sync timestamptz,
  encrypted_oauth_token text,
  unique (user_id, marketplace_id)
);

create table if not exists listings (
  id text primary key,
  source_id text not null,
  origin text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists watchlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  listing_id text not null references listings (id),
  notes text,
  max_bid numeric,
  status text not null default 'watching',
  unique (user_id, listing_id)
);

create table if not exists sourcing_agents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  rules jsonb not null,
  status text not null default 'paused'
);

create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  listing_id text not null,
  stage text not null,
  simulated boolean not null default true,
  timeline jsonb not null default '[]'::jsonb
);

create table if not exists inventory_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  listing_id text not null,
  acquisition_cost numeric not null,
  repair_spent numeric not null default 0,
  status text not null
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  action text not null,
  detail text,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table marketplace_connections enable row level security;
alter table watchlist_items enable row level security;
alter table sourcing_agents enable row level security;
alter table purchases enable row level security;
alter table inventory_items enable row level security;
alter table audit_logs enable row level security;

create policy "own profile" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "own connections" on marketplace_connections for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own watchlist" on watchlist_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own agents" on sourcing_agents for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own purchases" on purchases for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own inventory" on inventory_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own audit" on audit_logs for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Listings are readable sample/authorised catalogue rows. Writes stay server-side.
alter table listings enable row level security;
create policy "read listings" on listings for select using (true);
