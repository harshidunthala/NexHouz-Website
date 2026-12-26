# Environment
| Variable | Where | Notes |
|---|---|---|
| VITE_SUPABASE_URL | frontend/.env | Project URL |
| VITE_SUPABASE_ANON_KEY | frontend/.env | `anon` public key. Safe in the browser because the database enforces Row Level Security (migrations 001 and 002). |

Never commit `.env`. Never use the `service_role` key in the frontend. There are no other secrets: the admin's email and password live only in Supabase Auth.
Restart `npm run dev` after changing `.env`. Hosting must rewrite all paths to `index.html` (single-page app).
Full dashboard steps: `admin-setup-guide.md`.
