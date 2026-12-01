-- Content policies call private.is_admin(). The 2026-11-16 migration granted
-- usage on this schema to authenticated, and the live database no longer has it.
-- Without usage, an owner write fails before the policy can run.

grant usage on schema private to authenticated;
