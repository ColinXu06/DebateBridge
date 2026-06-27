-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)
-- to set up the coaches table for the debate coaching marketplace.
--
-- This version is scoped to Public Forum only, so there is no "formats"
-- column at all. Experience is modeled as:
--   experience_level: 'first_year' | 'high_schooler' | 'years'
--   experience_years: only meaningful when experience_level = 'years'

create table if not exists coaches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  price numeric not null check (price >= 0),
  price_unit text not null default 'hr',          -- "hr" or "session"
  experience_level text not null default 'years'
    check (experience_level in ('first_year', 'high_schooler', 'years')),
  experience_years integer not null default 0,    -- only used when experience_level = 'years'
  record_wins integer not null default 0,
  record_losses integer not null default 0,
  response_time text not null default '',         -- free text, e.g. "~2 hrs"
  availability text not null default '',          -- free text, e.g. "Mon, Wed evenings"
  bio text not null default '',
  contact_email text not null,
  icon text not null default 'ti-user',           -- tabler icon name, no "ti-filled"
  status text not null default 'pending'          -- 'pending' | 'published' | 'rejected'
    check (status in ('pending', 'published', 'rejected'))
);

-- Row Level Security: the public can only ever read published listings.
-- New submissions land as 'pending' and are invisible to the public until
-- you (the site owner) approve them via the /admin page, which uses the
-- service role key server-side and therefore bypasses these policies entirely.
alter table coaches enable row level security;

create policy "Public can view published coaches"
  on coaches for select
  using (status = 'published');

create policy "Anyone can submit a new listing as pending"
  on coaches for insert
  with check (status = 'pending');

create index if not exists coaches_status_idx on coaches (status);
create index if not exists coaches_price_idx on coaches (price);

-- ── Migration notes (only relevant if you already ran the OLD schema) ──
-- If you already created the table with "formats" and "years_experience"
-- columns from an earlier version, run this instead of the CREATE TABLE
-- above to migrate your existing table in place:
--
-- alter table coaches drop column if exists formats;
-- alter table coaches rename column years_experience to experience_years;
-- alter table coaches add column if not exists experience_level text not null default 'years'
--   check (experience_level in ('first_year', 'high_schooler', 'years'));
-- drop index if exists coaches_formats_idx;
