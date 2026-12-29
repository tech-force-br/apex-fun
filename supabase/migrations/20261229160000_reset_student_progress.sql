-- Reset one student's account progress.
-- Specs: specs/04-progress-and-scoring.md, specs/12-data-model.md
-- One call deletes every progress, topic_progress, and module_progress row for
-- that user. It takes only the user id, so the caller chooses whose rows go;
-- the admin-only reset server action passes the signed-in owner's own id, so
-- only the logged-in account is reset. The service-role key calls this. The
-- browser cannot.
--
-- module_progress is deleted here, unlike a module restart that keeps it.
-- That is deliberate: attempt 1 is the only attempt the screen shows, and a
-- reset returns the account to the state it would have on its first sign-in.
-- Drafts in local storage are cleared by the reset server action.
--
-- Two scopes, same call. The study map (modules page) passes a null module id
-- and clears the account's whole progress. A module page passes that module's
-- id and clears only that module's rows. A module reset is the same set the
-- module restart clears (that module's progress and topic_progress), plus that
-- module's module_progress row, so its attempt returns to 1. Every other
-- module is left alone.

create or replace function public.reset_student_progress(
  p_user_id uuid,
  p_module_id text default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer := 0;
  v_count integer := 0;
begin
  if p_user_id is null then
    return 0;
  end if;

  if p_module_id is null then
    delete from public.progress p
    where p.user_id = p_user_id;
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;

    delete from public.topic_progress tp
    where tp.user_id = p_user_id;
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;

    delete from public.module_progress mp
    where mp.user_id = p_user_id;
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;
  else
    delete from public.progress p
    where p.user_id = p_user_id
      and p.card_id in (
        select c.id
        from public.cards c
        join public.topics t on t.id = c.topic_id
        where t.module_id = p_module_id
      );
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;

    delete from public.topic_progress tp
    where tp.user_id = p_user_id
      and tp.topic_id in (
        select t.id
        from public.topics t
        where t.module_id = p_module_id
      );
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;

    delete from public.module_progress mp
    where mp.user_id = p_user_id
      and mp.module_id = p_module_id;
    get diagnostics v_count = row_count;
    v_deleted := v_deleted + v_count;
  end if;

  return v_deleted;
end;
$$;

revoke all on function public.reset_student_progress(uuid, text)
  from public, anon, authenticated;

grant execute on function public.reset_student_progress(uuid, text)
  to service_role;

comment on function public.reset_student_progress(uuid, text) is
  'Delete a student''s progress for one module, or every row when the module id is null. Service role only.';
