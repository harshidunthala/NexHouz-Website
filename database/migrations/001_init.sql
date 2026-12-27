-- Run in Supabase SQL editor.
create table public.profiles(
  id uuid primary key references auth.users on delete cascade,
  name text not null default '', role text not null default '', email text, mobile text not null default '',
  photo_url text, links jsonb not null default '{}'::jsonb, created_at timestamptz default now());
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select using (auth.uid()=id);
create policy "own profile write" on public.profiles for insert with check (auth.uid()=id);
create policy "own profile update" on public.profiles for update using (auth.uid()=id);
-- Create the profile from signup metadata (works even when email confirmation is on)
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,name,role,email,mobile,links) values(new.id,
  coalesce(new.raw_user_meta_data->>'name',''),coalesce(new.raw_user_meta_data->>'role',''),new.email,
  coalesce(new.raw_user_meta_data->>'mobile',''),coalesce(new.raw_user_meta_data->'links','{}'::jsonb)); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
-- Avatars bucket
insert into storage.buckets(id,name,public) values('avatars','avatars',true) on conflict do nothing;
create policy "avatar read" on storage.objects for select using (bucket_id='avatars');
create policy "avatar write own" on storage.objects for insert with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "avatar update own" on storage.objects for update using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
-- Also: Auth > URL Configuration: add <your-site>/employee/reset and /employee/login to Redirect URLs.
-- Public advisor listing (no email/mobile exposed). The view runs with its owner's rights on purpose so anonymous visitors can read it.
create view public.advisors as select id,name,role,photo_url,links from public.profiles where name <> '';
grant select on public.advisors to anon, authenticated;
-- Avatars are public-read, so anyone with a photo URL can view it (required for the public Our Advisors page).
