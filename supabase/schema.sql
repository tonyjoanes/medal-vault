-- =============================================================
-- Medal Vault — Supabase schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- =============================================================

create table if not exists medals (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid references auth.users(id) on delete cascade,
  race_name          text not null,
  distance           text,
  category           text,
  race_date          date not null,
  location           text,
  finish_time        text,
  pace               text,
  elevation_gain_m   integer,
  position           text,
  notes              text,
  color              text default '#FFD700',
  photo_url          text,
  strava_activity_id text,
  strava_activity_url text,
  created_at         timestamptz default now()
);

-- Enable RLS
alter table medals enable row level security;

-- For personal use with no auth: allow all operations via the anon key.
-- When you add Supabase Auth later, replace this policy with:
--   create policy "Users manage own medals" on medals
--     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Allow all operations (personal use)"
  on medals for all
  using (true)
  with check (true);
