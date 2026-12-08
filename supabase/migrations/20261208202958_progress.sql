-- Account progress for theory cards and exercise cards.
-- Specs: specs/12-data-model.md
-- Renames exercise_progress. The table is empty at this migration.
-- The browser can read its own rows. It cannot write. Server actions use
-- the service-role key, which bypasses these policies.

drop trigger if exists exercise_progress_guard on public.exercise_progress;
drop function if exists public.exercise_progress_guard();

alter table public.exercise_progress
  drop constraint exercise_progress_attempt_count_check,
  drop constraint exercise_progress_first_clean_implies_passed,
  drop constraint exercise_progress_passing_code_check;

alter table public.exercise_progress rename to progress;
alter table public.progress rename column exercise_id to card_id;
alter table public.progress
  rename constraint exercise_progress_user_exercise_unique to progress_user_card_unique;

alter index public.exercise_progress_exercise_idx rename to progress_card_idx;

alter table public.progress drop constraint exercise_progress_exercise_id_fkey;
alter table public.progress
  add constraint progress_card_fkey
  foreign key (card_id) references public.cards (id)
  on update cascade on delete cascade;

alter table public.progress alter column passed drop not null;
alter table public.progress alter column first_run_clean drop not null;
alter table public.progress alter column attempt_count drop not null;

alter table public.progress
  add column finished boolean not null default false;

comment on table public.progress is
  'One student and one card. A theory row is finished and has no score. An exercise row is a scored Run. The browser cannot write this table.';

comment on column public.progress.finished is
  'Set when Continue finishes the card. A theory row is inserted already finished.';

comment on column public.progress.first_run_clean is
  'Exercise only. Set on insert from the first scored Run. Updates cannot change it.';

comment on column public.progress.passing_code is
  'Exercise only. Last snippet that passed. Null until the first pass.';

create or replace function public.progress_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  kind text;
begin
  select c.card_type into kind
  from public.cards c
  where c.id = new.card_id;

  if kind is null then
    raise exception 'progress card is missing';
  end if;

  if kind = 'theory' then
    if new.passed is not null
      or new.first_run_clean is not null
      or new.attempt_count is not null
      or new.passing_code is not null
      or not new.finished
    then
      raise exception 'a theory progress row is finished and has no score';
    end if;
  elsif kind = 'exercise' then
    if new.passed is null
      or new.first_run_clean is null
      or new.attempt_count is null
      or new.attempt_count < 1
    then
      raise exception 'an exercise progress row needs a scored run';
    end if;
    if new.first_run_clean and not new.passed then
      raise exception 'first_run_clean requires passed';
    end if;
    if new.finished and not new.passed then
      raise exception 'finished requires passed';
    end if;
    if new.passed then
      if new.passing_code is null or btrim(new.passing_code) = '' then
        raise exception 'a pass keeps the passing code';
      end if;
    elsif new.passing_code is not null then
      raise exception 'a failed run has no passing code';
    end if;
  else
    raise exception 'progress card type is unknown';
  end if;

  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
      or new.user_id is distinct from old.user_id
      or new.card_id is distinct from old.card_id
      or new.first_run_clean is distinct from old.first_run_clean
      or new.created_at is distinct from old.created_at
    then
      raise exception 'progress identity and first_run_clean cannot change';
    end if;
    if old.passed and not new.passed then
      raise exception 'passed stays true';
    end if;
    if old.finished and not new.finished then
      raise exception 'finished stays true';
    end if;
    if old.attempt_count is not null
      and new.attempt_count is not null
      and new.attempt_count < old.attempt_count
    then
      raise exception 'attempt_count cannot decrease';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

create trigger progress_guard
  before insert or update on public.progress
  for each row
  execute function public.progress_guard();

revoke all on function public.progress_guard() from public, anon, authenticated;

drop policy if exists exercise_progress_select_own_or_admin on public.progress;

revoke all on table public.progress from public, anon, authenticated;
grant select on table public.progress to authenticated;

alter table public.progress enable row level security;

create policy progress_select_own_or_admin
  on public.progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

create table public.topic_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_id text not null references public.topics (id) on update cascade on delete cascade,
  reached_index integer not null,
  primary key (user_id, topic_id),
  constraint topic_progress_reached_check check (reached_index >= 0)
);

comment on table public.topic_progress is
  'Furthest card index a student has opened in one topic. The browser cannot write this table.';

comment on column public.topic_progress.reached_index is
  'The first card is 0. Updates cannot lower it.';

create or replace function public.topic_progress_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id
      or new.topic_id is distinct from old.topic_id
    then
      raise exception 'topic_progress identity cannot change';
    end if;
    if new.reached_index < old.reached_index then
      raise exception 'reached_index cannot decrease';
    end if;
  end if;
  return new;
end;
$$;

create trigger topic_progress_guard
  before update on public.topic_progress
  for each row
  execute function public.topic_progress_guard();

revoke all on function public.topic_progress_guard() from public, anon, authenticated;

revoke all on table public.topic_progress from public, anon, authenticated;
grant select on table public.topic_progress to authenticated;

alter table public.topic_progress enable row level security;

create policy topic_progress_select_own_or_admin
  on public.topic_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );
