-- Run this in Supabase SQL editor.
-- It creates cloud trip storage + share links.

create extension if not exists pgcrypto;

create table if not exists public.trips (
  id uuid primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  template text not null,
  start_date date not null,
  end_date date not null,
  passport_country text not null,
  destination_country text not null,
  items jsonb not null default '[]'::jsonb,
  share_id text,
  viewer_token text,
  editor_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists trips_owner_idx on public.trips(owner_id);
create index if not exists trips_updated_idx on public.trips(updated_at desc);

alter table public.trips enable row level security;

drop policy if exists "trip owner can read own trips" on public.trips;
create policy "trip owner can read own trips"
  on public.trips for select
  using (auth.uid() = owner_id);

drop policy if exists "trip owner can insert own trips" on public.trips;
create policy "trip owner can insert own trips"
  on public.trips for insert
  with check (auth.uid() = owner_id);

drop policy if exists "trip owner can update own trips" on public.trips;
create policy "trip owner can update own trips"
  on public.trips for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "trip owner can delete own trips" on public.trips;
create policy "trip owner can delete own trips"
  on public.trips for delete
  using (auth.uid() = owner_id);

create table if not exists public.shares (
  id text primary key,
  trip_name text not null,
  items jsonb not null default '[]'::jsonb,
  viewer_token text not null,
  editor_token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shares_updated_idx on public.shares(updated_at desc);

-- Shares are accessed from server API routes using SUPABASE_SERVICE_ROLE_KEY.
alter table public.shares enable row level security;
