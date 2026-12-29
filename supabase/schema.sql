

create table if not exists public.engineers (
  id text primary key,
  name text not null,
  photo text not null,
  specialty text not null check (specialty in ('civil','structural','architectural','electrical','water_plumbing')),
  neighbourhood text not null,
  years_experience integer not null check (years_experience >= 0),
  short_bio text not null default '',
  rating numeric(2,1) not null check (rating between 0 and 5),
  review_count integer not null check (review_count >= 0),
  verified boolean not null default false,
  is_demo boolean not null default true
);
create table if not exists public.engineer_projects (
  id text primary key,
  engineer_id text not null references public.engineers(id) on delete cascade,
  title text not null,
  type text not null check (type in ('residential','commercial','infrastructure','renovation','water_plumbing')),
  description text not null default '',
  year integer not null check (year between 1900 and 2200),
  location text not null,
  images text[] not null default '{}'
);
create index if not exists engineers_search_idx on public.engineers (specialty, neighbourhood, rating, years_experience);
create index if not exists engineer_projects_engineer_idx on public.engineer_projects (engineer_id, type);
alter table public.engineers enable row level security;
alter table public.engineer_projects enable row level security;
