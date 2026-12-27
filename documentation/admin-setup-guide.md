# Admin setup guide

Do these steps once, in order. Everything is done in your Supabase dashboard (supabase.com > your project).

## 1. Connect the website to your project
Settings > API: copy **Project URL** and the **anon public** key into `frontend/.env`:
```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
```
Never use or paste the `service_role` key into this project.

## 2. Run the database migrations
SQL Editor > New query:
1. If you have never run it: paste and run `database/migrations/001_init.sql`.
2. Paste and run `database/migrations/002_admin_and_bookings.sql`. It is safe to run twice, runs as one transaction, and keeps your existing advisors (they stay published; the old placeholder role "employee" becomes "Real Estate Advisor").

## 3. Create the first administrator
1. Authentication > Users > **Add user > Create new user**. Enter the admin's email and a strong password, tick **Auto Confirm User**.
2. SQL Editor: open `database/bootstrap_first_admin.sql`, replace `admin@example.com` with that exact email, and run it. The query at the bottom must return one row. Zero rows means the email does not match a user.
3. Open `https://YOUR-SITE/admin/login` and sign in.

There is no admin sign-up page and no admin email or password anywhere in the website code. Only someone with access to this dashboard can create an administrator.

To add another admin: create the user as in step 1, then run the insert from `bootstrap_first_admin.sql` with their email.
To remove an admin: run the delete statement in the comments at the bottom of that file (and delete the user in Authentication > Users if needed).

## 4. Turn off public sign-ups (important)
Authentication > Sign In / Providers (or "Providers > Email") > switch **off** "Allow new users to sign up". Even if left on, strangers cannot become admins (the database refuses), but turning it off stops pointless accounts. You can still add admins from the dashboard.

## 5. Check storage
Storage > Buckets: `avatars` must exist, be **Public**, with a 2 MB limit and image types only (migration 002 sets this). Photos can only be uploaded, replaced or deleted by admins.

## 6. Quick acceptance test
- Visit `/admin/dashboard` signed out: you are sent to `/admin/login`.
- Sign in as the admin: the dashboard shows counts.
- Manage Advisors: add an advisor with a photo, leave it unpublished; open `/advisors` in a private window (not listed). Publish; refresh `/advisors` (listed). Unpublish / delete to confirm they disappear.
- On the home page click BOOK FREE EXPERT SESSION, submit a test enquiry; it appears under Booking Enquiries. In a private window the same table cannot be read (Table Editor shows it only to you).
- Sign in with any non-admin Supabase user: "not authorized" and no access.

## How access is enforced
- `admin_users` holds the allowlist. It has no API access at all (RLS on, no policies, privileges revoked), so a signed-in user cannot add themselves.
- `public.is_admin()` answers only for the caller. Every admin policy (advisors, bookings, photo storage) uses it.
- Visitors can only INSERT three booking columns (name, phone, location); status/date are set by the database. They cannot read, update or delete bookings. Max 3 enquiries per phone number per 15 minutes.
- The public site reads advisors only through the `advisors` view: published rows, columns `id, name, role, photo_url, links`.

## Troubleshooting
- "This account is not authorized": the email is not in `admin_users`; re-run step 3.2 and check it returns a row.
- Booking submit says "temporarily unavailable": `frontend/.env` values are missing; restart `npm run dev` after editing.
- Photo upload fails: file must be JPG, PNG or WebP, 2 MB or smaller; confirm migration 002 ran.
