# Setup guide
Extract the ZIP, then `cd nexhouz-website/frontend && npm install && npm run dev`. Supabase and admin steps: `admin-setup-guide.md`.

## Verification status (what was actually tested)
Tested in a sandbox:
- `tsc --noEmit` and `npm run build`: pass.
- Database: migrations 001 then 002 applied to a real PostgreSQL 16 containing legacy employee data. Existing advisors were carried over; running 002 twice changes nothing and does not resurrect deleted advisors. A permission matrix was run for the roles visitor, signed-in non-admin and admin (visitor cannot read/update/delete bookings or forge status/date; non-admin cannot add themselves to `admin_users`, read drafts, or write advisors/storage; admin can do everything allowed; rate limit and validation constraints work).
- Browser (Playwright/Chromium) against real PostgREST + that database: 53 checks covering the booking popup (validation, busy state, success toast, stored row, rate limit), tel: links, public advisors page, admin route protection, non-admin refusal, admin login/logout, advisor add/edit/photo replace/remove/publish/unpublish/delete, booking search/filter/status/delete, and mobile layouts (no horizontal scroll).

NOT tested (needs your real Supabase project): Supabase Auth itself (a stand-in issued the sign-in tokens), the Supabase Storage service and its policies (policies were tested as SQL; uploads went to a stand-in), email, real devices/Safari, and production hosting. Follow the acceptance test in `admin-setup-guide.md` after setup.
