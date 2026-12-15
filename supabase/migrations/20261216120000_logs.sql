-- Backend error log. Specs: specs/12-data-model.md
-- Only errors are written for now. The browser cannot read or write this table.
-- Server actions write with the service-role key. The owner can read every row.

create table public.logs (
  id uuid primary key default gen_random_uuid(),
  environment text not null,
  level text not null,
  user_id uuid references public.profiles (id) on delete set null,
  user_label text not null,
  source text not null,
  stack text,
  context jsonb not null default '{}'::jsonb,
  message text not null,
  created_at timestamptz not null default now(),
  constraint logs_environment_check check (environment in ('local', 'production')),
  constraint logs_level_check check (level in ('error', 'info')),
  constraint logs_source_not_blank check (btrim(source) <> ''),
  constraint logs_message_not_blank check (btrim(message) <> ''),
  constraint logs_user_label_not_blank check (btrim(user_label) <> '')
);

comment on table public.logs is
  'Backend error log. One row is one error returned to a caller. The browser cannot read or write it.';

comment on column public.logs.environment is
  'local or production. The app that wrote the row. Set from appEnvironment().';

comment on column public.logs.level is
  'error or info. Only error rows are written for now.';

comment on column public.logs.user_id is
  'profiles.id of the account that triggered the row. Null for an anonymous caller. Set null when the account is deleted.';

comment on column public.logs.user_label is
  'Display name captured at insert time, or anon when the caller had no profile. Survives account deletion.';

comment on column public.logs.source is
  'The backend path that returned the error, for example registerAccount or loadScoredExercise.';

comment on column public.logs.stack is
  'Stack trace when the error carries one. Null otherwise.';

comment on column public.logs.context is
  'Small jsonb bag of extra details. No secrets, keys, or student code.';

comment on column public.logs.message is
  'Human-readable error text.';

comment on column public.logs.created_at is
  'When the row was written. A daily job deletes rows older than two weeks.';

create index logs_created_at_idx on public.logs (created_at);
create index logs_environment_created_idx on public.logs (environment, created_at desc);

-- The browser stays out. service_role bypasses row level security and still
-- needs table grants, so a server action can insert. The select grant to
-- authenticated is inert for a student: RLS row-filters it, so only the owner
-- (private.is_admin()) reads a row, and no app path reads this table from the
-- browser. Specs: specs/12-data-model.md.
revoke all on table public.logs from public, anon, authenticated;
grant select on table public.logs to authenticated;
grant select, insert, update, delete on table public.logs to service_role;

alter table public.logs enable row level security;

-- The owner can read the log. A student cannot, because private.is_admin()
-- is false for every account except the owner.
create policy logs_select_admin
  on public.logs
  for select
  to authenticated
  using ((select private.is_admin()));
