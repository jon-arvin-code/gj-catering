-- GJ Refreshment & Catering Services — Supabase schema
-- Safe to re-run (idempotent). Paste into Supabase Dashboard > SQL Editor > Run.

create table if not exists bookings (
  id text primary key,
  full_name text not null,
  email text,
  phone text,
  messenger text,
  address text,
  event_type text,
  event_date date,
  event_time text,
  venue text,
  guest_count integer,
  package_name text,
  package_id text,
  budget text,
  special_requests text,
  preferred_contact text,
  quote_total numeric,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists food_sets (
  id text primary key,
  name text not null,
  price_per_pax numeric not null default 0,
  min_pax integer not null default 100,
  mains jsonb not null default '[]'::jsonb,
  sides jsonb not null default '[]'::jsonb,
  soup jsonb not null default '[]'::jsonb,
  desserts jsonb not null default '[]'::jsonb,
  drinks jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists wedding_packages (
  id text primary key,
  name text not null,
  price numeric not null default 0,
  min_pax integer not null default 100,
  free_pax integer not null default 10,
  mains jsonb not null default '[]'::jsonb,
  appetizers jsonb not null default '[]'::jsonb,
  soup jsonb not null default '[]'::jsonb,
  desserts jsonb not null default '[]'::jsonb,
  welcome_drinks jsonb not null default '[]'::jsonb,
  inclusions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table bookings enable row level security;
alter table food_sets enable row level security;
alter table wedding_packages enable row level security;

-- No login system on this site (same trust model as the anon key being
-- shipped client-side). If real access control is needed later, add
-- Supabase Auth and tighten these policies.
drop policy if exists "Allow all - bookings" on bookings;
create policy "Allow all - bookings" on bookings for all using (true) with check (true);

drop policy if exists "Allow all - food_sets" on food_sets;
create policy "Allow all - food_sets" on food_sets for all using (true) with check (true);

drop policy if exists "Allow all - wedding_packages" on wedding_packages;
create policy "Allow all - wedding_packages" on wedding_packages for all using (true) with check (true);

create index if not exists bookings_event_date_idx on bookings (event_date);
create index if not exists bookings_status_idx on bookings (status);
