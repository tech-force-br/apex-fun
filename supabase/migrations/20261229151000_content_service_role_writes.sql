-- The owner builder save writes content tables with the service-role client
-- (apps/web/src/lib/curriculum-write.ts). The 2026-12-01 content migration
-- revoked all table privileges and granted writes only to authenticated, so
-- service_role could read but not insert, update, or delete. service_role
-- bypasses row level security but still needs the SQL grant. Specs:
-- specs/08-content-admin.md, specs/12-data-model.md.

grant select, insert, update, delete on table public.modules to service_role;
grant select, insert, update, delete on table public.topics to service_role;
grant select, insert, update, delete on table public.cards to service_role;
grant select, insert, update, delete on table public.theory_cards to service_role;
grant select, insert, update, delete on table public.exercises to service_role;
grant select, insert, update, delete on table public.hidden_tests to service_role;
grant select, insert, update, delete on table public.value_replacements to service_role;
grant select, insert, update, delete on table public.compile_fail_tests to service_role;
