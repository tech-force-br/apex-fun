-- Rewrite every content id from its old slug to a uuid.
-- Specs: specs/12-data-model.md (Id migration to uuid, 2026-12-29).
-- The seed loaded slug ids. This migration makes every content id a uuid and
-- carries every foreign key with it, so account progress follows its card and
-- topic to the new id instead of being orphaned.
--
-- Every content foreign key is `on update cascade`, so updating a table's own
-- `id` cascades to the rows that point at it, including `progress`,
-- `topic_progress`, and `module_progress`. Each table is remapped once, with
-- its parent already on uuids, in dependency order: modules, topics, cards,
-- hidden_tests, value_replacements. `compile_fail_tests` already hold uuids and
-- are left as they are.
--
-- The mapping is a temp table built from the current ids and `gen_random_uuid()`
-- so each old id maps to exactly one new uuid for the whole transaction.

begin;

-- The identity guards on progress, topic_progress, and module_progress are
-- BEFORE UPDATE triggers that forbid a key change. A cascade update of a foreign
-- key is exactly that, so they are disabled for this remap and restored after.

alter table public.topic_progress disable trigger topic_progress_guard;
alter table public.module_progress disable trigger module_progress_guard;
alter table public.progress disable trigger progress_guard;

-- modules
create temp table _id_map_modules on commit drop as
  select id as old_id, gen_random_uuid()::text as new_id
  from public.modules;
update public.modules m
  set id = map.new_id
  from _id_map_modules map
  where m.id = map.old_id;

-- topics
create temp table _id_map_topics on commit drop as
  select id as old_id, gen_random_uuid()::text as new_id
  from public.topics;
update public.topics t
  set id = map.new_id
  from _id_map_topics map
  where t.id = map.old_id;

-- cards
create temp table _id_map_cards on commit drop as
  select id as old_id, gen_random_uuid()::text as new_id
  from public.cards;
update public.cards c
  set id = map.new_id
  from _id_map_cards map
  where c.id = map.old_id;

-- hidden_tests
create temp table _id_map_hidden_tests on commit drop as
  select id as old_id, gen_random_uuid()::text as new_id
  from public.hidden_tests;
update public.hidden_tests h
  set id = map.new_id
  from _id_map_hidden_tests map
  where h.id = map.old_id;

-- value_replacements
create temp table _id_map_value_replacements on commit drop as
  select id as old_id, gen_random_uuid()::text as new_id
  from public.value_replacements;
update public.value_replacements v
  set id = map.new_id
  from _id_map_value_replacements map
  where v.id = map.old_id;

alter table public.topic_progress enable trigger topic_progress_guard;
alter table public.module_progress enable trigger module_progress_guard;
alter table public.progress enable trigger progress_guard;

commit;
