-- Daily prune of error logs. Specs: specs/12-data-model.md
-- Rows older than two weeks are deleted. Runs in pg_cron at 03:15 UTC.
-- pg_cron ships with Supabase; enable it in the dashboard if the create below
-- fails on a plan that does not have it.

create extension if not exists pg_cron with schema extensions;

-- Security definer so the job's owner can delete. The browser cannot call it:
-- execute stays with the database owner only.
create or replace function public.prune_logs()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed integer;
begin
  delete from public.logs
  where created_at < now() - interval '2 weeks';
  get diagnostics removed = row_count;
  return removed;
end;
$$;

comment on function public.prune_logs() is
  'Delete log rows older than two weeks. Returns the number removed. Run daily by pg_cron.';

revoke all on function public.prune_logs() from public, anon, authenticated;

-- cron.schedule is idempotent by job name: a rerun updates the existing job.
select cron.schedule(
  'prune-logs',
  '15 3 * * *',
  $$select public.prune_logs();$$
);
