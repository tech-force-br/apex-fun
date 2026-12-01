-- Curriculum tables. Specs: specs/12-data-model.md
-- Students read modules, topics, card structure, theory bodies, exercise prompts,
-- and theory Apex samples. Checks stay owner-only. Tables start empty.

create table public.modules (
  id text primary key,
  name_en text not null,
  name_pt_br text not null,
  sort_order integer not null,
  status text not null,
  constraint modules_name_en_not_blank check (btrim(name_en) <> ''),
  constraint modules_name_pt_br_not_blank check (btrim(name_pt_br) <> ''),
  constraint modules_sort_order_check check (sort_order >= 0),
  constraint modules_status_check check (status in ('open', 'coming_later'))
);

comment on table public.modules is
  'A map stop. Curriculum is shared, so there is no environment column.';

comment on column public.modules.status is
  'open or coming_later. Students can still read a coming_later row. Locks stay in the app.';

create table public.topics (
  id text primary key,
  module_id text not null references public.modules (id) on update cascade on delete cascade,
  name_en text not null,
  name_pt_br text not null,
  sort_order integer not null,
  constraint topics_name_en_not_blank check (btrim(name_en) <> ''),
  constraint topics_name_pt_br_not_blank check (btrim(name_pt_br) <> ''),
  constraint topics_sort_order_check check (sort_order >= 0)
);

comment on table public.topics is
  'A folder inside a module.';

create table public.cards (
  id text primary key,
  topic_id text not null references public.topics (id) on update cascade on delete cascade,
  card_type text not null,
  sort_order integer not null,
  constraint cards_type_check check (card_type in ('theory', 'exercise')),
  constraint cards_sort_order_check check (sort_order >= 0)
);

comment on table public.cards is
  'One theory card or one exercise card. The type does not change after insert.';

create table public.theory_cards (
  card_id text primary key references public.cards (id) on update cascade on delete cascade,
  body_en text not null,
  body_pt_br text not null,
  sample_apex text not null default '',
  constraint theory_cards_body_en_not_blank check (btrim(body_en) <> ''),
  constraint theory_cards_body_pt_br_not_blank check (btrim(body_pt_br) <> '')
);

comment on table public.theory_cards is
  'Lesson text and the optional read-only Apex sample. Students can read every column.';

comment on column public.theory_cards.sample_apex is
  'English Apex shown on the card. Empty when the card has no sample.';

create table public.exercises (
  card_id text primary key references public.cards (id) on update cascade on delete cascade,
  prompt_en text not null,
  prompt_pt_br text not null,
  constraint exercises_prompt_en_not_blank check (btrim(prompt_en) <> ''),
  constraint exercises_prompt_pt_br_not_blank check (btrim(prompt_pt_br) <> '')
);

comment on table public.exercises is
  'The exercise prompt. Students can read every column. Checks live in hidden_tests.';

create table public.hidden_tests (
  id text primary key,
  exercise_id text not null references public.exercises (card_id) on update cascade on delete cascade,
  sort_order integer not null,
  check_apex text not null,
  message_en text not null,
  message_pt_br text not null,
  preview_code text not null default '',
  constraint hidden_tests_sort_order_check check (sort_order >= 0),
  constraint hidden_tests_check_apex_not_blank check (btrim(check_apex) <> ''),
  constraint hidden_tests_message_en_not_blank check (btrim(message_en) <> ''),
  constraint hidden_tests_message_pt_br_not_blank check (btrim(message_pt_br) <> '')
);

comment on table public.hidden_tests is
  'Run-clean checks. Owner-only. The browser does not load these rows.';

create table public.value_replacements (
  id text primary key,
  hidden_test_id text not null references public.hidden_tests (id) on update cascade on delete cascade,
  sort_order integer not null,
  variable_name text not null,
  apex_value text not null,
  constraint value_replacements_sort_order_check check (sort_order >= 0),
  constraint value_replacements_name_not_blank check (btrim(variable_name) <> ''),
  constraint value_replacements_value_not_blank check (btrim(apex_value) <> ''),
  constraint value_replacements_value_one_line check (position(E'\n' in apex_value) = 0)
);

comment on table public.value_replacements is
  'Owner-only. One Apex variable name per hidden test, ignoring case.';

create table public.compile_fail_tests (
  id text primary key,
  sort_order integer not null,
  preview_code text not null default '',
  match_text text not null,
  message_en text not null,
  message_pt_br text not null,
  constraint compile_fail_tests_sort_order_check check (sort_order >= 0),
  constraint compile_fail_tests_match_text_not_blank check (btrim(match_text) <> ''),
  constraint compile_fail_tests_message_en_not_blank check (btrim(message_en) <> ''),
  constraint compile_fail_tests_message_pt_br_not_blank check (btrim(message_pt_br) <> '')
);

comment on table public.compile_fail_tests is
  'Site-wide compile explanations. Owner-only. Every exercise uses this list. No check Apex.';

create index topics_module_order_idx on public.topics (module_id, sort_order, id);
create index cards_topic_order_idx on public.cards (topic_id, sort_order, id);
create index hidden_tests_exercise_order_idx on public.hidden_tests (exercise_id, sort_order, id);
create index value_replacements_test_order_idx on public.value_replacements (hidden_test_id, sort_order, id);
create unique index value_replacements_name_once_idx
  on public.value_replacements (hidden_test_id, lower(variable_name));
create index compile_fail_tests_order_idx on public.compile_fail_tests (sort_order, id);
create index modules_order_idx on public.modules (sort_order, id);

create or replace function public.cards_reject_type_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.card_type is distinct from old.card_type then
    raise exception 'card type cannot change';
  end if;
  return new;
end;
$$;

create trigger cards_reject_type_change
  before update of card_type on public.cards
  for each row
  execute function public.cards_reject_type_change();

create or replace function public.theory_cards_require_theory()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.cards as c
    where c.id = new.card_id
      and c.card_type = 'theory'
  ) then
    raise exception 'theory_cards.card_id must reference a theory card';
  end if;
  return new;
end;
$$;

create trigger theory_cards_require_theory
  before insert or update of card_id on public.theory_cards
  for each row
  execute function public.theory_cards_require_theory();

create or replace function public.exercises_require_exercise()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.cards as c
    where c.id = new.card_id
      and c.card_type = 'exercise'
  ) then
    raise exception 'exercises.card_id must reference an exercise card';
  end if;
  return new;
end;
$$;

create trigger exercises_require_exercise
  before insert or update of card_id on public.exercises
  for each row
  execute function public.exercises_require_exercise();

revoke all on function public.cards_reject_type_change() from public, anon, authenticated;
revoke all on function public.theory_cards_require_theory() from public, anon, authenticated;
revoke all on function public.exercises_require_exercise() from public, anon, authenticated;

revoke all on table public.modules from public, anon, authenticated;
revoke all on table public.topics from public, anon, authenticated;
revoke all on table public.cards from public, anon, authenticated;
revoke all on table public.theory_cards from public, anon, authenticated;
revoke all on table public.exercises from public, anon, authenticated;
revoke all on table public.hidden_tests from public, anon, authenticated;
revoke all on table public.value_replacements from public, anon, authenticated;
revoke all on table public.compile_fail_tests from public, anon, authenticated;

grant select on table public.modules to authenticated;
grant select on table public.topics to authenticated;
grant select on table public.cards to authenticated;
grant select on table public.theory_cards to authenticated;
grant select on table public.exercises to authenticated;

grant insert, update, delete on table public.modules to authenticated;
grant insert, update, delete on table public.topics to authenticated;
grant insert, update, delete on table public.cards to authenticated;
grant insert, update, delete on table public.theory_cards to authenticated;
grant insert, update, delete on table public.exercises to authenticated;
grant select, insert, update, delete on table public.hidden_tests to authenticated;
grant select, insert, update, delete on table public.value_replacements to authenticated;
grant select, insert, update, delete on table public.compile_fail_tests to authenticated;

alter table public.modules enable row level security;
alter table public.topics enable row level security;
alter table public.cards enable row level security;
alter table public.theory_cards enable row level security;
alter table public.exercises enable row level security;
alter table public.hidden_tests enable row level security;
alter table public.value_replacements enable row level security;
alter table public.compile_fail_tests enable row level security;

create policy modules_select_authenticated
  on public.modules
  for select
  to authenticated
  using (true);

create policy topics_select_authenticated
  on public.topics
  for select
  to authenticated
  using (true);

create policy cards_select_authenticated
  on public.cards
  for select
  to authenticated
  using (true);

create policy theory_cards_select_authenticated
  on public.theory_cards
  for select
  to authenticated
  using (true);

create policy exercises_select_authenticated
  on public.exercises
  for select
  to authenticated
  using (true);

create policy hidden_tests_select_admin
  on public.hidden_tests
  for select
  to authenticated
  using ((select private.is_admin()));

create policy value_replacements_select_admin
  on public.value_replacements
  for select
  to authenticated
  using ((select private.is_admin()));

create policy compile_fail_tests_select_admin
  on public.compile_fail_tests
  for select
  to authenticated
  using ((select private.is_admin()));

create policy modules_insert_admin
  on public.modules
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy modules_update_admin
  on public.modules
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy modules_delete_admin
  on public.modules
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy topics_insert_admin
  on public.topics
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy topics_update_admin
  on public.topics
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy topics_delete_admin
  on public.topics
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy cards_insert_admin
  on public.cards
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy cards_update_admin
  on public.cards
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy cards_delete_admin
  on public.cards
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy theory_cards_insert_admin
  on public.theory_cards
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy theory_cards_update_admin
  on public.theory_cards
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy theory_cards_delete_admin
  on public.theory_cards
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy exercises_insert_admin
  on public.exercises
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy exercises_update_admin
  on public.exercises
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy exercises_delete_admin
  on public.exercises
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy hidden_tests_insert_admin
  on public.hidden_tests
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy hidden_tests_update_admin
  on public.hidden_tests
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy hidden_tests_delete_admin
  on public.hidden_tests
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy value_replacements_insert_admin
  on public.value_replacements
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy value_replacements_update_admin
  on public.value_replacements
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy value_replacements_delete_admin
  on public.value_replacements
  for delete
  to authenticated
  using ((select private.is_admin()));

create policy compile_fail_tests_insert_admin
  on public.compile_fail_tests
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy compile_fail_tests_update_admin
  on public.compile_fail_tests
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy compile_fail_tests_delete_admin
  on public.compile_fail_tests
  for delete
  to authenticated
  using ((select private.is_admin()));
