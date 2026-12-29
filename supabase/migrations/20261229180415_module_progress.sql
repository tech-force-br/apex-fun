-- Which attempt of a module a student is on.
-- Specs: specs/12-data-model.md, specs/04-progress-and-scoring.md
-- One row per student per module. It is not deleted by a module restart, so the
-- attempt number is the one thing the restart keeps. The browser can read its
-- own rows. It cannot write. The settle server action uses the service-role key.

create table public.module_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  module_id text not null references public.modules (id) on update cascade on delete cascade,
  attempt integer not null default 1,
  primary key (user_id, module_id),
  constraint module_progress_attempt_check check (attempt >= 1)
);

comment on table public.module_progress is
  'Which attempt of a module a student is on. A restart raises it and does not delete it. The browser cannot write this table.';

comment on column public.module_progress.attempt is
  'Runs from 1. Raised by 1 when a Continue on the last card misses the 90% line. It never decreases. A pass leaves it as it is.';

create or replace function public.module_progress_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The trigger is BEFORE UPDATE only. Identity must not change and attempt
  -- must not decrease. Insert uses the column default; delete is unrestricted.
  if new.user_id is distinct from old.user_id
    or new.module_id is distinct from old.module_id
  then
    raise exception 'module_progress identity cannot change';
  end if;
  if new.attempt < old.attempt then
    raise exception 'attempt cannot decrease';
  end if;
  return new;
end;
$$;

create trigger module_progress_guard
  before update on public.module_progress
  for each row
  execute function public.module_progress_guard();

revoke all on function public.module_progress_guard() from public, anon, authenticated;

revoke all on table public.module_progress from public, anon, authenticated;
grant select on table public.module_progress to authenticated;

alter table public.module_progress enable row level security;

create policy module_progress_select_own_or_admin
  on public.module_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
  );

-- The service-role key writes this table through settle_module_continue.
grant select, insert, update, delete on table public.module_progress to service_role;
