create table if not exists listings (
  id text primary key,
  source_id text not null,
  origin text not null,
  status text not null,
  registration text,
  make text,
  model text,
  year integer,
  mileage integer,
  price numeric,
  fuel text,
  transmission text,
  listed_at timestamptz,
  last_verified_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists listings_active_source_idx on listings (status, source_id);
create index if not exists listings_make_model_idx on listings (make, model);
create index if not exists listings_price_idx on listings (price);
create index if not exists listings_registration_idx on listings (registration);

create table if not exists listing_events (
  id text primary key,
  listing_id text not null,
  source_id text not null,
  event_type text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists listing_events_created_idx on listing_events (created_at);

create table if not exists sync_runs (
  id text primary key,
  source_id text not null,
  status text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  fetched integer not null default 0,
  upserted integer not null default 0,
  removed integer not null default 0,
  error text
);

create table if not exists history_checks (
  id text primary key,
  listing_id text,
  registration text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
