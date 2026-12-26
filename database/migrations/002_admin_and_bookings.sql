-- =====================================================================
-- NexHouz  |  Migration 002  |  Admin portal, advisor management, booking enquiries
--
-- HOW TO RUN: Supabase Dashboard > SQL Editor > paste this whole file > Run.
-- Run it AFTER 001_init.sql. It is safe to run more than once (idempotent).
-- It runs as ONE transaction: if anything fails, nothing is applied.
--
-- WHAT IT DOES
--   1. admin_users      allowlist of administrators + is_admin() check used by every policy
--   2. advisor_profiles admin-managed advisors (copies your existing public advisors once)
--   3. advisors (view)  the ONLY thing the public website reads: published advisors, safe columns
--   4. booking_enquiries public can INSERT only; only admins can read / update / delete
--   5. Retires the employee self-service flow (signup trigger, self-edit policies)
--   6. avatars storage bucket: public read by URL, admin-only upload / replace / delete
--
-- AFTER RUNNING: follow documentation/admin-setup-guide.md to create the first administrator.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. ADMIN ALLOWLIST
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- No policies on purpose, and no grants: nothing can read or write this table through the API
-- (anon key or a signed-in user). Rows are added only from the SQL editor (see bootstrap_first_admin.sql).
-- That is what stops a normal user from making themselves an administrator.
revoke all on public.admin_users from anon, authenticated;

-- The single source of truth for "is the caller an admin?". SECURITY DEFINER so it can read admin_users
-- even though callers cannot. It only ever answers about the CALLER (auth.uid()), never about anyone else.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. ADVISOR PROFILES (managed only by admins)
-- ---------------------------------------------------------------------
do $$
begin
  -- Remember whether this table already existed, so existing advisors are copied exactly once
  -- (re-running this file must never bring back an advisor that an admin deleted).
  perform set_config('nexhouz.advisors_existed',
    (to_regclass('public.advisor_profiles') is not null)::text, true);
end $$;

create table if not exists public.advisor_profiles (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null,
  role_title   text not null default 'Real Estate Advisor',
  photo_url    text,              -- public URL shown on the website
  photo_path   text,              -- object path inside the 'avatars' bucket (used to replace / delete the file)
  links        jsonb not null default '{}'::jsonb,   -- optional public social links (carried over from old profiles)
  is_published boolean not null default false,
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint advisor_name_len  check (char_length(btrim(full_name))  between 2 and 80),
  constraint advisor_role_len  check (char_length(btrim(role_title)) between 2 and 80),
  constraint advisor_links_obj check (jsonb_typeof(links) = 'object')
);

create index if not exists advisor_profiles_pub_name_idx on public.advisor_profiles (is_published, full_name);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  new.full_name  := btrim(new.full_name);
  new.role_title := btrim(new.role_title);
  return new;
end $$;

drop trigger if exists advisor_profiles_touch on public.advisor_profiles;
create trigger advisor_profiles_touch
  before insert or update on public.advisor_profiles
  for each row execute function public.touch_updated_at();

-- One-time copy of the advisors that were already public (employee profiles with a name).
-- They stay PUBLISHED so the website does not change on the day you deploy. Admins can unpublish later.
-- Old signups stored the placeholder role 'employee'; that is mapped to the default designation.
do $$
begin
  if current_setting('nexhouz.advisors_existed', true) = 'false'
     and to_regclass('public.profiles') is not null then
    insert into public.advisor_profiles (id, full_name, role_title, photo_url, photo_path, links, is_published, created_at)
    select p.id,
           btrim(p.name),
           case when lower(btrim(coalesce(p.role, ''))) in ('', 'employee') then 'Real Estate Advisor' else left(btrim(p.role), 80) end,
           p.photo_url,
           case when p.photo_url is not null then p.id::text || '/avatar' end,
           case when jsonb_typeof(p.links) = 'object' then p.links else '{}'::jsonb end,
           true,
           coalesce(p.created_at, now())
    from public.profiles p
    where char_length(btrim(p.name)) between 2 and 80
    on conflict (id) do nothing;
  end if;
end $$;

alter table public.advisor_profiles enable row level security;
revoke all on public.advisor_profiles from anon, authenticated;
grant select, insert, update, delete on public.advisor_profiles to authenticated;   -- RLS below limits this to admins

drop policy if exists "advisors admin all" on public.advisor_profiles;
create policy "advisors admin all" on public.advisor_profiles
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 3. PUBLIC ADVISOR VIEW (the only advisor data the public site can read)
-- ---------------------------------------------------------------------
-- Only published rows, only public-safe columns. No email, no mobile, no created_by, no draft rows.
-- The view runs with its owner's rights ON PURPOSE so anonymous visitors can read it without any
-- access to the advisor_profiles table itself (Supabase's linter may flag this: it is intended).
drop view if exists public.advisors;
create view public.advisors as
  select id, full_name as name, role_title as role, photo_url, links
  from public.advisor_profiles
  where is_published;

revoke all on public.advisors from public, anon, authenticated;
grant select on public.advisors to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. BOOKING ENQUIRIES
-- ---------------------------------------------------------------------
create table if not exists public.booking_enquiries (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  phone      text not null,           -- 10-digit Indian mobile, digits only (the app strips +91 / spaces)
  location   text not null,
  status     text not null default 'New',
  created_at timestamptz not null default now(),
  constraint booking_name_len     check (char_length(btrim(full_name)) between 2 and 80),
  constraint booking_phone_format check (phone ~ '^[6-9][0-9]{9}$'),
  constraint booking_location_len check (char_length(btrim(location)) between 2 and 120),
  constraint booking_status_valid check (status in ('New', 'Contacted', 'Completed'))
);

create index if not exists booking_enquiries_created_idx on public.booking_enquiries (created_at desc);
create index if not exists booking_enquiries_status_idx  on public.booking_enquiries (status);
create index if not exists booking_enquiries_phone_idx   on public.booking_enquiries (phone, created_at desc);

-- Basic abuse protection: trims text and allows at most 3 enquiries per phone number per 15 minutes.
-- SECURITY DEFINER because anonymous visitors have no permission to read the table themselves.
create or replace function public.booking_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  new.full_name := btrim(new.full_name);
  new.location  := btrim(new.location);
  if (select count(*) from public.booking_enquiries b
       where b.phone = new.phone and b.created_at > now() - interval '15 minutes') >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke all on function public.booking_before_insert() from public;

drop trigger if exists booking_enquiries_before_insert on public.booking_enquiries;
create trigger booking_enquiries_before_insert
  before insert on public.booking_enquiries
  for each row execute function public.booking_before_insert();

alter table public.booking_enquiries enable row level security;
revoke all on public.booking_enquiries from anon, authenticated;

-- Visitors (not logged in, or logged in): INSERT three columns only. They cannot choose status, id or date,
-- and they have no SELECT / UPDATE / DELETE privilege at all.
grant insert (full_name, phone, location) on public.booking_enquiries to anon, authenticated;
-- Signed-in users get these privileges, but the policies below only let ADMINS use them.
grant select, delete on public.booking_enquiries to authenticated;
grant update (status) on public.booking_enquiries to authenticated;

drop policy if exists "booking public insert" on public.booking_enquiries;
create policy "booking public insert" on public.booking_enquiries
  for insert to anon, authenticated
  with check (status = 'New');

drop policy if exists "booking admin select" on public.booking_enquiries;
create policy "booking admin select" on public.booking_enquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "booking admin update" on public.booking_enquiries;
create policy "booking admin update" on public.booking_enquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "booking admin delete" on public.booking_enquiries;
create policy "booking admin delete" on public.booking_enquiries
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------
-- 5. RETIRE THE EMPLOYEE SELF-SERVICE FLOW
-- ---------------------------------------------------------------------
-- New sign-ups no longer create an employee profile, and employees can no longer edit profiles themselves.
-- The old public.profiles table is kept (read-only, own row) so no data is lost.
drop trigger  if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

drop policy if exists "own profile write"  on public.profiles;
drop policy if exists "own profile update" on public.profiles;
revoke insert, update, delete on public.profiles from anon, authenticated;

-- ---------------------------------------------------------------------
-- 6. STORAGE: advisor photographs ('avatars' bucket)
-- ---------------------------------------------------------------------
-- Public bucket: a photo is viewable by anyone who has its URL (needed for the public Our Advisors page).
-- Listing, uploading, replacing and deleting are admin-only. Images only, max 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatar read"         on storage.objects;
drop policy if exists "avatar write own"    on storage.objects;
drop policy if exists "avatar update own"   on storage.objects;
drop policy if exists "avatars admin select" on storage.objects;
drop policy if exists "avatars admin insert" on storage.objects;
drop policy if exists "avatars admin update" on storage.objects;
drop policy if exists "avatars admin delete" on storage.objects;

create policy "avatars admin select" on storage.objects
  for select to authenticated using (bucket_id = 'avatars' and public.is_admin());
create policy "avatars admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'avatars' and public.is_admin());
create policy "avatars admin update" on storage.objects
  for update to authenticated using (bucket_id = 'avatars' and public.is_admin())
  with check (bucket_id = 'avatars' and public.is_admin());
create policy "avatars admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'avatars' and public.is_admin());

commit;
