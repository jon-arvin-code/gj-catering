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

-- Add-ons and furniture, one flat table distinguished by `type`.
-- type: 'addon' | 'furniture'
create table if not exists pricing_items (
  id text primary key,
  type text not null default 'addon',
  category text not null default 'General',
  name text not null,
  price numeric not null default 0,
  unit text not null default 'each',
  updated_at timestamptz not null default now()
);

-- Generic key/value settings blob — flexible on purpose so new admin-editable
-- settings (rates, travel zones, staffing rules, themes, etc.) can be added
-- later without new migrations. `id` is the setting's key.
create table if not exists settings (
  id text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Manually blocked dates (holidays, fully booked, owner unavailable) —
-- separate from `bookings` so the owner can block a date with no inquiry.
create table if not exists blocked_dates (
  id text primary key, -- the date itself, 'YYYY-MM-DD'
  reason text,
  updated_at timestamptz not null default now()
);

alter table bookings enable row level security;
alter table food_sets enable row level security;
alter table wedding_packages enable row level security;
alter table pricing_items enable row level security;
alter table settings enable row level security;
alter table blocked_dates enable row level security;

-- No login system on this site (same trust model as the anon key being
-- shipped client-side). If real access control is needed later, add
-- Supabase Auth and tighten these policies.
drop policy if exists "Allow all - bookings" on bookings;
create policy "Allow all - bookings" on bookings for all using (true) with check (true);

drop policy if exists "Allow all - food_sets" on food_sets;
create policy "Allow all - food_sets" on food_sets for all using (true) with check (true);

drop policy if exists "Allow all - wedding_packages" on wedding_packages;
create policy "Allow all - wedding_packages" on wedding_packages for all using (true) with check (true);

drop policy if exists "Allow all - pricing_items" on pricing_items;
create policy "Allow all - pricing_items" on pricing_items for all using (true) with check (true);

drop policy if exists "Allow all - settings" on settings;
create policy "Allow all - settings" on settings for all using (true) with check (true);

drop policy if exists "Allow all - blocked_dates" on blocked_dates;
create policy "Allow all - blocked_dates" on blocked_dates for all using (true) with check (true);

create index if not exists bookings_event_date_idx on bookings (event_date);
create index if not exists bookings_status_idx on bookings (status);
create index if not exists pricing_items_type_idx on pricing_items (type);
