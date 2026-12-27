# NexHouz Real Estate Advisory

Website for NexHouz (Hyderabad): a public site (home with booking popup, company links, advisors, contact) and a secure **admin portal** where an administrator manages the advisors shown on the website and the booking enquiries submitted by visitors.

## Technologies
React 18, Vite 5, TypeScript, Tailwind CSS 3, React Router 6, Lucide React, Supabase (Auth, PostgreSQL, Storage) via `@supabase/supabase-js`. There is no custom backend server: Supabase is the backend and **Row Level Security in the database is what enforces access**, not the frontend.

## Implemented features
**Public website**
- Home page: logo and heading tightened together; **BOOK FREE EXPERT SESSION** opens a booking popup; **TALK TO AN ADVISOR** opens the phone dialer (`tel:+918585854853`).
- Booking popup: Full Name, Contact Number, Location, SUBMIT. Validation (Indian mobile numbers, +91 accepted), loading state, error and success messages, closes on success. Saved to Supabase table `booking_enquiries` (no localStorage, no fake success).
- Our Advisors / advisor profile: shows only **published** advisors (photo, name, role), read from a restricted database view. No emails or mobile numbers are exposed.
- Contact Us: centralised, clickable (`tel:`) phone numbers, address, email, Google Maps buttons. Links page unchanged apart from the Find Our Office map URL.

**Admin portal** (`/admin/login`, not linked from the public site)
- Email + password sign-in (Supabase Auth). No sign-up page. Access is decided by the database allowlist `admin_users` through `is_admin()`.
- Protected routes `/admin/dashboard`, `/admin/advisors`, `/admin/bookings`; unauthorised users are redirected to the login page; secure logout; sessions are re-verified when the tab becomes active.
- Dashboard: total / published / unpublished advisors, total / new booking enquiries, latest enquiries.
- Manage Advisors: add, edit, upload / replace / delete photo (Supabase Storage), publish / unpublish, delete with confirmation.
- Booking Enquiries: table (desktop) / cards (mobile), search, status filter, change status (New / Contacted / Completed), delete with confirmation, click-to-call phone numbers.
- The old employee self-service portal (signup, login, reset, profile editing) was removed. Old `/employee/...` links redirect to `/admin/login`.

- **Landing page animation:** the Hyderabad background has independent layers: drifting clouds, gently moving lake water with shimmering sunset reflections, and up to three passenger aircraft with contrails. See `documentation/landing-animation/README.md`.

## Structure
```
nexhouz-website/
  frontend/                   Vite app
    src/pages.tsx             public pages        src/BookingModal.tsx booking popup
    src/admin/                admin portal (auth, layout, dashboard, advisors, bookings)
    src/lib/booking.ts        validation + submit src/config.ts  phone numbers, URLs (edit here)
    src/useAdvisors.ts        public advisors     src/ui.tsx     shared UI
  database/
    migrations/001_init.sql                 original schema
    migrations/002_admin_and_bookings.sql   admin allowlist, advisors, bookings, RLS, storage
    bootstrap_first_admin.sql               one-time first-admin script (run by hand)
  documentation/              admin-setup-guide.md, setup-guide.md, environment-setup.md, project-structure.md
  .env.example                copy to frontend/.env
```

## Run locally
Prerequisite: Node.js 18+.
```bash
cd frontend
cp .env.example .env        # Windows: copy .env.example .env   (then fill in your two Supabase values)
npm install
npm run dev                 # http://localhost:5173
npm run build && npm run preview
```
Without Supabase values the public site still runs (sample advisors), but booking submissions and the admin portal are unavailable on purpose. Nothing is faked.

## Set up Supabase (one time)
Follow **`documentation/admin-setup-guide.md`**. Summary: run `001_init.sql` (skip if already run), run `002_admin_and_bookings.sql`, create the admin user in the dashboard, run `bootstrap_first_admin.sql` with that email, then turn off public sign-ups.

## Deploy
Follow **`documentation/deployment-guide.md`** for production build settings, hosting environment variables, SPA route fallbacks, Supabase production configuration, and release checks.

## Manual Supabase actions still required
1. Run `002_admin_and_bookings.sql` in the SQL Editor.
2. Create the first admin user (Authentication > Users > Add user) and run `bootstrap_first_admin.sql` with their email.
3. Turn OFF "Allow new users to sign up" (Authentication > Sign In / Providers).
4. Put your project URL and anon key in `frontend/.env`. Never use the `service_role` key in this project.
5. Recommended before launch: enable CAPTCHA / rate limits for Auth, host with a rewrite of all paths to `index.html`.

## Status
See `documentation/setup-guide.md` ("Verification status") for exactly what was and was not tested.
