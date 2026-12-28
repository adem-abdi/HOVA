create extension if not exists pgcrypto;

create table if not exists public.properties (
  id text primary key,
  title text not null,
  description text not null default '',
  neighbourhood text not null,
  address_note text not null default '',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  monthly_rent_usd numeric(10,2) not null check (monthly_rent_usd > 0),
  bedrooms integer not null check (bedrooms >= 0),
  bathrooms integer not null check (bathrooms >= 0),
  furnished boolean not null default false,
  parking boolean not null default false,
  water_reliability text not null check (water_reliability in ('reliable','intermittent','unknown')),
  property_type text not null,
  images text[] not null default '{}',
  available_from date not null,
  status text not null check (status in ('available','reserved','rented')),
  verification_status text not null check (verification_status in ('verified','unverified')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists properties_search_idx on public.properties (status, neighbourhood, monthly_rent_usd);

create table if not exists public.viewing_requests (
  id uuid primary key default gen_random_uuid(),
  property_id text not null references public.properties(id),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 30),
  preferred_date date not null,
  preferred_time text not null default '',
  note text not null default '' check (char_length(note) <= 500),
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

alter table public.properties enable row level security;
alter table public.viewing_requests enable row level security;
-- There are intentionally no anon/authenticated policies. Server-side service-role access only.
