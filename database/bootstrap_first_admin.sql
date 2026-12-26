-- =====================================================================
-- NexHouz  |  FIRST-ADMIN BOOTSTRAP  (run once, by hand, in the Supabase SQL Editor)
--
-- This is NOT a migration. Nothing in the website can run it, which is the point:
-- only someone with access to your Supabase dashboard can create an administrator.
--
-- BEFORE YOU RUN IT
--   1. Supabase Dashboard > Authentication > Users > "Add user" > "Create new user".
--      Enter the administrator's email and a strong password, and tick "Auto Confirm User".
--   2. Replace admin@example.com below with that SAME email, then press Run.
--
-- The email is typed here, in the dashboard, and nowhere in the website code.
-- =====================================================================

insert into public.admin_users (user_id, note)
select id, 'first administrator'
from auth.users
where lower(email) = lower('admin@example.com')      -- <-- CHANGE THIS to the admin's email
on conflict (user_id) do nothing;

-- Check: this must return exactly one row. Zero rows means the email does not match any user.
select u.email, a.created_at as admin_since
from public.admin_users a
join auth.users u on u.id = a.user_id;

-- To ADD another administrator later: create the user in the dashboard, then run the insert above with their email.
-- To REMOVE an administrator:
--   delete from public.admin_users where user_id = (select id from auth.users where lower(email) = lower('someone@example.com'));
