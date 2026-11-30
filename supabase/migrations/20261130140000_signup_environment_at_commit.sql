-- GoTrue inserts auth.users first, then updates raw_app_meta_data in the same
-- transaction. An immediate insert trigger only sees provider and providers.
-- This trigger waits until commit, reads environment from app metadata, and
-- rejects the signup when that value is missing. A browser sign-up cannot
-- write app metadata, so it fails here.
-- Specs: specs/12-data-model.md

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen_language text;
  chosen_environment text;
  chosen_email text;
begin
  select
    u.raw_user_meta_data ->> 'language',
    u.raw_app_meta_data ->> 'environment',
    u.email
  into chosen_language, chosen_environment, chosen_email
  from auth.users as u
  where u.id = new.id;

  if chosen_language is null or chosen_language not in ('en', 'pt-BR') then
    raise exception 'signup language must be en or pt-BR';
  end if;

  if chosen_environment is null or chosen_environment not in ('local', 'production') then
    raise exception 'signup environment must be local or production';
  end if;

  insert into public.profiles (id, language, is_admin, email, environment)
  values (new.id, chosen_language, false, chosen_email, chosen_environment);

  return null;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists on_auth_user_app_metadata_updated on auth.users;
drop trigger if exists signup_commit_debug on auth.users;
drop function if exists public.debug_signup_commit();

create constraint trigger on_auth_user_created
  after insert on auth.users
  deferrable initially deferred
  for each row
  execute function public.handle_new_user();
