-- Run this in the Supabase project's SQL editor (Dashboard > SQL Editor > New query).
--
-- MIGRATING an existing project from an earlier version of this schema (no
-- real orders exist yet, so this is a safe drop + recreate):
--   drop table if exists order_day_plans;
--   alter table orders drop column if exists plan_variant;
--   alter table orders drop column if exists protein_plan;
--   alter table orders drop column if exists body_weight_kg;
--   alter table orders add column if not exists menu_type text not null default 'full';
--   alter table orders add column if not exists include_sunday boolean not null default false;
-- Then re-run the order_day_plans create statement below.

create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  locale text,
  created_at timestamptz not null default now()
);

alter table waitlist enable row level security;

-- Public visitors may insert their own signup, but cannot read, update,
-- or delete any row (including their own) — keeps the email list private.
create policy "Anyone can join the waitlist" on waitlist
  for insert
  to anon
  with check (true);

-- ---------------------------------------------------------------------
-- Checkout: customers, addresses, orders, day plans, delivery batching.
-- ---------------------------------------------------------------------

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  -- This customer's own code to share with friends (growfood-style referral
  -- program — track it now even before there's a redemption UI for it).
  referral_code text not null unique,
  referred_by_code text,
  loyalty_credits_thb integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists delivery_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  province text not null,
  postal_code text not null,
  delivery_notes text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  delivery_address_id uuid not null references delivery_addresses(id),
  duration text not null, -- Duration id, e.g. "1week"
  calories integer not null,
  menu_type text not null default 'full', -- 'full' | 'lunchOnly'
  include_sunday boolean not null default false,
  restrictions text[] not null default '{}',
  total_thb integer not null,
  discount_pct integer not null default 0,
  referral_code_used text,
  payment_method text not null, -- 'card' | 'promptpay'
  payment_status text not null default 'pending', -- 'pending' | 'paid' | 'failed'
  omise_charge_id text,
  status text not null default 'upcoming', -- 'upcoming' | 'active' | 'completed' | 'cancelled'
  created_at timestamptz not null default now()
);

create table if not exists order_day_plans (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  day_number integer not null,
  week_day text not null, -- 'mon'..'sun' — which fixed weekly-menu day this maps to
  -- [{ slot, dishId, kcal, proteinG, grams }, ...] — jsonb rather than fixed
  -- per-slot columns so the fixed menu can add slots (2nd breakfast, protein
  -- shake) for higher calorie tiers without a schema change.
  dishes jsonb not null,
  total_kcal integer not null,
  total_protein_g numeric not null,
  total_cost_thb integer not null
);

create table if not exists order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  drop_number integer not null,
  day_numbers integer[] not null,
  delivery_date date not null,
  cutoff_at timestamptz not null,
  -- 'scheduled' today; a future customer dashboard can flip a drop to
  -- 'skipped' before cutoff_at, mirroring the pause/skip mechanic that
  -- established meal-delivery services use to reduce churn.
  status text not null default 'scheduled'
);

-- These tables hold PII and payment references, so unlike the waitlist
-- table above they get NO anon policies at all: RLS is enabled with zero
-- policies, which means only the service_role key (used exclusively from
-- server-side API routes, never a browser) can read or write them.
alter table customers enable row level security;
alter table delivery_addresses enable row level security;
alter table orders enable row level security;
alter table order_day_plans enable row level security;
alter table order_deliveries enable row level security;
