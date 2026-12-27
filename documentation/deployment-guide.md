# Production deployment

The frontend is a static Vite application. Supabase provides its database, authentication, and photo storage; there is no application server to deploy.

## Build and publish

1. Use Node.js 18 or newer.
2. In Vercel, either keep the repository root as the project root (the root `vercel.json` installs/builds `frontend` and publishes `frontend/dist`) or set the project's Root Directory to `frontend` (which uses `frontend/vercel.json` and the Vite defaults).
3. For other hosts, configure the project root as `frontend`, run `npm ci && npm run build`, and publish `dist`.
4. Add these environment variables to the hosting provider's **build environment**:

   | Variable | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |

   Vite embeds `VITE_*` values into browser assets during the build. They are public, so use only the anon/public key. Never provide a Supabase `service_role` key.

5. Deploy and wait for the production build to complete.

`frontend/public/_redirects` provides the SPA fallback for Netlify and Cloudflare Pages. The root `vercel.json` supports Vercel projects rooted at the repository; `frontend/vercel.json` supports Vercel projects rooted at `frontend`. For another static host, configure unknown application routes to serve `/index.html` with HTTP 200 while leaving existing asset paths untouched. This is required for direct visits and refreshes on `/advisors`, `/contact`, and `/admin/...`.

## Supabase production setup

Complete the database migration, first-admin creation, and Auth sign-up restrictions in [admin-setup-guide.md](./admin-setup-guide.md). Before launch, also:

- Set the production site URL in Supabase Auth's URL configuration and allow the production origin.
- Confirm `001_init.sql` and `002_admin_and_bookings.sql` have been applied to the production project.
- Confirm the `avatars` bucket exists and is public for photo delivery; its write policies must remain admin-only.
- Keep public sign-ups disabled and use an admin account created through the documented bootstrap process.
- Use the production project's URL and anon key in the hosting provider; do not copy local `.env` files to the server.

## Release checks

- Run `npm ci` and `npm run build` from `frontend`; the generated site is `frontend/dist`.
- Open the root page and directly load/refresh `/advisors`, `/contact`, and `/admin/login`.
- Submit a test booking and confirm it appears in the admin portal; remove the test enquiry afterward.
- Sign in as the configured administrator, verify advisor photo upload and booking management, then sign out.
- Confirm a non-admin account cannot enter the admin portal and public visitors cannot access booking records.
- Check the deployed site on a phone-sized viewport and review the browser console and hosting logs for errors.

If either Supabase build variable is missing or incorrect, advisor data, booking submissions, and admin authentication will not work as expected. The local sample-advisor fallback is intended for development, not as production data.
