-- Initial schema for Lima One Site Tracker
-- Applied to project gmjfnlaegzqdjaqmulyn on 2026-05-13
-- This file documents the live schema. If you need to recreate the database
-- (new Supabase project, etc.), run this file in the Supabase SQL editor.

-- Builders table
create table public.builders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  phone text,
  email text,
  linkedin text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Properties (sites) table
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  address text not null,
  town text,
  builder_id uuid references public.builders(id) on delete set null,
  status text not null default 'Discovered',
  notes text,
  next_followup date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Outreach touches (Email, LinkedIn, Phone, Text, In-person, Drive-by)
create table public.touches (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  channel text not null,
  touch_date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

-- Site visit notes with optional photos
create table public.site_visits (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  visit_date date not null default current_date,
  note text,
  photo_url text,
  photo_path text,
  created_at timestamptz not null default now()
);

-- Custom pipeline statuses
create table public.statuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order int not null,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index idx_properties_builder on public.properties(builder_id);
create index idx_properties_status on public.properties(status);
create index idx_properties_next_followup on public.properties(next_followup);
create index idx_touches_property on public.touches(property_id);
create index idx_touches_date on public.touches(touch_date desc);
create index idx_site_visits_property on public.site_visits(property_id);

-- Seed default statuses
insert into public.statuses (name, sort_order) values
  ('Discovered', 1),
  ('Researching', 2),
  ('Outreach Started', 3),
  ('In Conversation', 4),
  ('In Pipeline', 5),
  ('Closed', 6),
  ('Dead', 7);

-- Auto-update updated_at on row modification
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_builders_updated_at
  before update on public.builders
  for each row execute function public.set_updated_at();

create trigger trg_properties_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

-- Enable RLS and create permissive policies.
-- Auth is intentionally disabled; access is controlled by URL secrecy.
alter table public.builders enable row level security;
alter table public.properties enable row level security;
alter table public.touches enable row level security;
alter table public.site_visits enable row level security;
alter table public.statuses enable row level security;

create policy "allow all on builders" on public.builders for all using (true) with check (true);
create policy "allow all on properties" on public.properties for all using (true) with check (true);
create policy "allow all on touches" on public.touches for all using (true) with check (true);
create policy "allow all on site_visits" on public.site_visits for all using (true) with check (true);
create policy "allow all on statuses" on public.statuses for all using (true) with check (true);

-- Storage bucket for site visit photos
insert into storage.buckets (id, name, public)
values ('site-photos', 'site-photos', true)
on conflict (id) do nothing;

create policy "Public read site-photos"
  on storage.objects for select
  using (bucket_id = 'site-photos');

create policy "Anon upload site-photos"
  on storage.objects for insert
  with check (bucket_id = 'site-photos');

create policy "Anon delete site-photos"
  on storage.objects for delete
  using (bucket_id = 'site-photos');
