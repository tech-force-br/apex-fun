-- The service-role key writes progress. It bypasses row level security
-- and still needs table grants. The browser stays select-only.
-- Specs: specs/12-data-model.md

grant select, insert, update, delete on table public.progress to service_role;
grant select, insert, update, delete on table public.topic_progress to service_role;
