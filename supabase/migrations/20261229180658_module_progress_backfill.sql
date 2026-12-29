-- Backfill module_progress for students who already had progress.
-- Specs: specs/12-data-model.md
-- One row per (user, module) that already had at least one progress row, at
-- attempt = 1. The existing progress rows cannot prove a past restart, because
-- a restart deletes that module's progress rows, so attempt = 1 is the honest
-- default. Later attempts are counted by settle_module_continue.

insert into public.module_progress (user_id, module_id, attempt)
select distinct p.user_id, t.module_id, 1
from public.progress p
join public.cards c on c.id = p.card_id
join public.topics t on t.id = c.topic_id
on conflict (user_id, module_id) do nothing;
