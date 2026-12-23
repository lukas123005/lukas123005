-- Barber Luka: Personal Hair & Grooming Consultant
-- Postgres / Supabase schema. Run in Supabase SQL editor or with `supabase db push`.
-- Security model:
--   * Customers sign in with Whop OAuth; the server creates a Supabase session for them.
--   * Every customer table has Row Level Security: a user can read and write only their own rows.
--   * Knowledge tables are readable by everyone signed in, writable only by role 'admin'.
--   * Whop webhooks and entitlement writes use the service-role key on the server only.

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------ roles & users
create type app_role as enum ('customer', 'barber', 'admin');

create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  whop_user_id  text unique,                -- user_xxx from Whop
  email         text,
  display_name  text,
  role          app_role not null default 'customer',
  language      text not null default 'sq' check (language in ('sq','en')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('admin','barber'));
$$;

-- ------------------------------------------------------------------ Whop access
-- One row per Whop membership. Written ONLY by the webhook handler (service role).
create table public.entitlements (
  id                   uuid primary key default gen_random_uuid(),
  whop_membership_id   text unique not null,  -- mem_xxx
  whop_user_id         text not null,
  whop_product_id      text not null,         -- prod_xxx
  status               text not null,         -- active, trialing, canceled, expired, past_due ...
  valid                boolean not null default false,
  renewal_period_end   timestamptz,
  last_event           text,
  updated_at           timestamptz not null default now()
);
create index on public.entitlements (whop_user_id);

-- Raw webhook log for audit and idempotency (webhook-id header is unique).
create table public.whop_events (
  webhook_id   text primary key,
  type         text not null,
  payload      jsonb not null,
  received_at  timestamptz not null default now()
);

create or replace function public.has_access(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles p join entitlements e on e.whop_user_id = p.whop_user_id
    where p.id = uid and e.valid
  ) or exists (select 1 from profiles where id = uid and role in ('admin','barber'));
$$;

-- ------------------------------------------------------------------ knowledge base
create type evidence_level as enum ('verified', 'professional', 'subjective');
create type record_status as enum ('draft', 'approved', 'archived');

create table public.sources (
  id         text primary key,
  title      text not null,
  publisher  text not null,
  url        text,
  status     text not null check (status in ('verified','to_verify','internal')),
  checked_at timestamptz,
  notes      text
);

-- Haircuts, beards, product types: the structured fields the engine scores live in `data` (jsonb),
-- validated by the app with the same TypeScript types used by the engine (src/knowledge/types.ts).
-- Only status = 'approved' records reach customers.
create table public.haircuts (
  id          text primary key,
  data        jsonb not null,
  status      record_status not null default 'draft',
  version     int not null default 1,
  approved_by uuid references profiles(id),
  approved_at timestamptz,
  updated_at  timestamptz not null default now()
);

create table public.beards (like public.haircuts including all);
create table public.product_types (like public.haircuts including all);
create table public.face_shapes (like public.haircuts including all);
create table public.hair_types (like public.haircuts including all);

-- Specific branded products, optional, linked to a product type.
create table public.products (
  id              uuid primary key default gen_random_uuid(),
  product_type_id text not null references product_types(id),
  brand           text not null,
  name            text not null,
  claims_verified boolean not null default false, -- only verified claims are shown
  url             text,
  notes           text,
  status          record_status not null default 'draft'
);

create table public.record_sources (
  record_table text not null,
  record_id    text not null,
  source_id    text not null references sources(id),
  primary key (record_table, record_id, source_id)
);

-- Reference photos (paths in the private 'reference' bucket).
create table public.reference_photos (
  id          uuid primary key default gen_random_uuid(),
  haircut_id  text references haircuts(id) on delete cascade,
  beard_id    text references beards(id) on delete cascade,
  storage_path text not null,
  credit      text,          -- photographer / rights holder
  rights_ok   boolean not null default false
);

-- ------------------------------------------------------------------ customer data
create table public.consultations (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references profiles(id) on delete cascade,
  status             text not null default 'draft' check (status in ('draft','submitted','completed')),
  answers            jsonb not null default '{}',   -- questionnaire (validated with zod)
  face_shape_auto    text,                          -- from photo analysis, if any
  face_shape_final   text,                          -- confirmed or corrected by the customer
  results            jsonb,                         -- engine output, frozen at completion
  engine_version     text,
  kb_snapshot        jsonb,                         -- ids + versions of records used
  barber_notes       text,                          -- written by staff
  created_at         timestamptz not null default now(),
  completed_at       timestamptz
);
create index on public.consultations (user_id);

create table public.photo_consents (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  consultation_id uuid references consultations(id) on delete cascade,
  consent_text_version text not null,
  granted_at      timestamptz not null default now(),
  revoked_at      timestamptz
);

create table public.photos (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references profiles(id) on delete cascade,
  consultation_id uuid not null references consultations(id) on delete cascade,
  kind            text not null check (kind in ('front','left','right','back','top')),
  storage_path    text not null,       -- private bucket 'customer-photos/{user_id}/...'
  quality         jsonb,               -- brightness, blur, face found...
  created_at      timestamptz not null default now()
);

create table public.audit_log (
  id         bigserial primary key,
  actor      uuid,
  action     text not null,
  target     text,
  details    jsonb,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------ Row Level Security
alter table profiles          enable row level security;
alter table entitlements      enable row level security;
alter table whop_events       enable row level security;
alter table sources           enable row level security;
alter table haircuts          enable row level security;
alter table beards            enable row level security;
alter table product_types     enable row level security;
alter table face_shapes       enable row level security;
alter table hair_types        enable row level security;
alter table products          enable row level security;
alter table record_sources    enable row level security;
alter table reference_photos  enable row level security;
alter table consultations     enable row level security;
alter table photo_consents    enable row level security;
alter table photos            enable row level security;
alter table audit_log         enable row level security;

-- profiles: own row; admins see all. Role can only change via admin.
create policy "own profile read"   on profiles for select using (id = auth.uid() or is_staff());
create policy "own profile update" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
create policy "admin manage profiles" on profiles for all using (is_admin()) with check (is_admin());

-- entitlements & events: users read their own entitlement; writes only via service role (no policy).
create policy "own entitlement read" on entitlements for select
  using (whop_user_id = (select whop_user_id from profiles where id = auth.uid()) or is_staff());

-- knowledge: approved rows readable by paying customers; everything for staff; writes admin only.
do $$
declare t text;
begin
  foreach t in array array['haircuts','beards','product_types','face_shapes','hair_types'] loop
    execute format('create policy "kb read" on %I for select using ((status = ''approved'' and has_access(auth.uid())) or is_staff())', t);
    execute format('create policy "kb admin" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;
create policy "sources read"  on sources for select using (auth.uid() is not null);
create policy "sources admin" on sources for all using (is_admin()) with check (is_admin());
create policy "products read" on products for select using ((status = 'approved' and has_access(auth.uid())) or is_staff());
create policy "products admin" on products for all using (is_admin()) with check (is_admin());
create policy "rs read"  on record_sources for select using (auth.uid() is not null);
create policy "rs admin" on record_sources for all using (is_admin()) with check (is_admin());
create policy "ref read"  on reference_photos for select using (has_access(auth.uid()));
create policy "ref admin" on reference_photos for all using (is_admin()) with check (is_admin());

-- customer data: owner only (and staff read). Creating a consultation requires paid access.
create policy "own consultations read"   on consultations for select using (user_id = auth.uid() or is_staff());
create policy "own consultations insert" on consultations for insert with check (user_id = auth.uid() and has_access(auth.uid()));
create policy "own consultations update" on consultations for update using (user_id = auth.uid() and status <> 'completed');
create policy "own consultations delete" on consultations for delete using (user_id = auth.uid() or is_admin());
create policy "staff notes" on consultations for update using (is_staff());

create policy "own consents" on photo_consents for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own photos"   on photos for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "staff photos read" on photos for select using (is_staff());
create policy "audit admin" on audit_log for select using (is_admin());

-- ------------------------------------------------------------------ storage
insert into storage.buckets (id, name, public) values
  ('customer-photos', 'customer-photos', false),
  ('reference', 'reference', false),
  ('reports', 'reports', false)
on conflict (id) do nothing;

-- customers can only touch files under their own folder: customer-photos/{auth.uid()}/...
create policy "own photo files" on storage.objects for all
  using (bucket_id = 'customer-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'customer-photos' and (storage.foldername(name))[1] = auth.uid()::text
              and exists (select 1 from photo_consents c where c.user_id = auth.uid() and c.revoked_at is null));
create policy "own report files" on storage.objects for select
  using (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "reference read" on storage.objects for select
  using (bucket_id = 'reference' and has_access(auth.uid()));
create policy "reference admin" on storage.objects for all
  using (bucket_id = 'reference' and is_admin()) with check (bucket_id = 'reference' and is_admin());

-- ------------------------------------------------------------------ right to deletion
-- Deletes photos rows, consents and consultations for the calling user. The API route also removes
-- the storage files (storage API) before calling this.
create or replace function public.delete_my_data() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from photos where user_id = auth.uid();
  delete from photo_consents where user_id = auth.uid();
  delete from consultations where user_id = auth.uid();
  insert into audit_log (actor, action) values (auth.uid(), 'delete_my_data');
end $$;
grant execute on function public.delete_my_data() to authenticated;
