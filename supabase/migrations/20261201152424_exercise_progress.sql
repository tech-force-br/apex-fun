-- One progress row per student per exercise. Specs: specs/12-data-model.md
-- The browser can read its own rows. It cannot write. The scoring server
-- action uses the service-role key, which bypasses these policies.

create table public.exercise_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  exercise_id text not null references public.exercises (card_id) on update cascade on delete cascade,
  passed boolean not null,
  first_run_clean boolean not null,
  attempt_count integer not null,
  passing_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint exercise_progress_user_exercise_unique unique (user_id, exercise_id),
  constraint exercise_progress_attempt_count_check check (attempt_count >= 1),
  constraint exercise_progress_first_clean_implies_passed check (not first_run_clean or passed),
  constraint exercise_progress_passing_code_check check (
    (
      passed
      and passing_code is not null
      and btrim(passing_code) <> ''
    )
    or (
      not passed
      and passing_code is null
    )
  )
);

comment on table public.exercise_progress is
  'Scored Runs for one student and one exercise. The browser cannot write this table.';

comment on column public.exercise_progress.first_run_clean is
  'Set on insert from the first scored Run. Updates cannot change it.';

comment on column public.exercise_progress.passing_code is
  'Last snippet that passed. Null until the first pass.';

create index exercise_progress_exercise_idx
  on public.exercise_progress (exercise_id);

create or replace function public.exercise_progress_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
    or new.user_id is distinct from old.user_id
    or new.exercise_id is distinct from old.exercise_id
    or new.first_run_clean is distinct from old.first_run_clean
    or new.created_at is distinct from old.created_at
  then
    raise exception 'exercise_progress identity and first_run_clean cannot change';
  end if;
  if old.passed and not new.passed then
    raise exception 'passed stays true';
  end if;
  if new.attempt_count < old.attempt_count then
    raise exception 'attempt_count cannot decrease';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

create trigger exercise_progress_guard
  before update on public.exercise_progress
  for each row
  execute function public.exercise_progress_guard();

revoke all on function public.exercise_progress_guard() from public, anon, authenticated;

revoke all on table public.exercise_progress from public, anon, authenticated;
grant select on table public.exercise_progress to authenticated;

alter table public.exercise_progress enable row level security;

create policy exercise_progress_select_own_or_admin
  on public.exercise_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );
