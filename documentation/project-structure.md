# Project structure
- Routes (`frontend/src/App.tsx`): public `/`, `/links`, `/advisors`, `/advisors/:id`, `/contact`; admin `/admin/login`, `/admin/dashboard`, `/admin/advisors`, `/admin/bookings` (everything under `/admin/*` is handled by `src/admin/index.tsx`); old `/employee/*` redirects to `/admin/login`.
- Public pages: `src/pages.tsx`. Booking popup: `src/BookingModal.tsx`, logic in `src/lib/booking.ts`. Shared UI (Logo, Shell, Field, Avatar): `src/ui.tsx`.
- Admin: `src/admin/AdminAuth.tsx` (session + server check via `is_admin()`, route guard `RequireAdmin`), `AdminLayout.tsx` (sidebar), `AdminLogin.tsx`, `Dashboard.tsx`, `Advisors.tsx` (+ `photos.ts` for Storage), `Bookings.tsx`, `common.tsx` (modals, toasts, states).
- Data: `config.ts` (phone numbers `ADVISOR_PHONE` / `CONTACT`, URLs), `useAdvisors.ts` (reads the public `advisors` view), `data.tsx` (sample advisors used only without Supabase). `lib/supabase.ts` creates the client only when both env vars exist.
- Database: `database/migrations/001_init.sql`, `002_admin_and_bookings.sql`, and the manual `database/bootstrap_first_admin.sql`.
