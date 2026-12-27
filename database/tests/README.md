# Database permission tests (optional, local only)
These scripts check the Row Level Security rules from `002_admin_and_bookings.sql` on a **throw-away local PostgreSQL** (never run them on your Supabase project: they create fake users and roles).

```bash
createdb nx_test
psql -d nx_test -f 00_supabase_stubs.sql                      # fake Supabase roles/schemas
psql -d nx_test -f ../migrations/001_init.sql
psql -d nx_test -f ../migrations/002_admin_and_bookings.sql
psql -d nx_test -f rls_permission_test.sql                    # each line says what it EXPECTS (denied / 0 rows / OK)
psql -d nx_test -f rate_limit_test.sql
```
Note: use `rate_limit_test.sql` for the rate-limit check (the one-letter locations in the permission test are rejected by the minimum-length rule, which is expected).
