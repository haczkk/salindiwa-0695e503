## Root cause

The `public` schema tables have **no Data API grants** for `anon`, `authenticated`, or `service_role`. PostgREST (the layer the frontend calls) requires explicit `GRANT` statements on every table — RLS policies alone are not enough.

Verified in the database:
- `literary_works`, `translation_decisions`, `profiles`, `team_members`, `app_config`, `user_roles`, `moderation_log` → **zero grants** for the API roles.
- The 3 stored works (`The Road Not Taken`, `Stopping by Woods…`, `The Gift of the Magi`) all have `status=approved`, `hidden=false`. The RLS policies are correct.

Effect:
- Public visitors: every query returns "permission denied", so Aklatan shows empty.
- Logged-in admin: same denial on the work detail page (the fetch fails), which is why clicking a work doesn't open it.

(This is the classic remix-from-older-project GRANTs issue. See the platform's "data-api-permission-denied" guidance.)

## Fix

One migration that adds the missing grants, matched to each table's RLS policies:

```sql
-- Public-read tables (have at least one permissive policy for anon)
GRANT SELECT ON public.literary_works TO anon;
GRANT SELECT ON public.translation_decisions TO anon;
GRANT SELECT ON public.team_members TO anon;

-- All tables: authenticated users get full CRUD (RLS still enforces row scope)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.literary_works         TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.translation_decisions  TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles               TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_members           TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles             TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moderation_log         TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_config             TO authenticated;

-- Service role (edge / admin code)
GRANT ALL ON public.literary_works, public.translation_decisions,
             public.profiles, public.team_members, public.user_roles,
             public.moderation_log, public.app_config TO service_role;
```

Notes:
- `user_roles`, `profiles`, `moderation_log`, `app_config` intentionally do **not** get `anon` access — their policies all scope to `auth.uid()` or owner.
- No code changes needed; the RLS policies and the existing `aklatan` queries are already correct.

## Verification after migration runs

1. Visit `/aklatan` while signed out → the 3 approved works appear.
2. Sign in as admin, click any work → detail page loads with translation decisions.
3. Re-query grants: every listed table shows the expected rows for `anon`/`authenticated`/`service_role`.