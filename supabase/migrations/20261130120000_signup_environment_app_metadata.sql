-- Signup environment comes from app metadata. Only the service role can write that.
-- A browser sign-up cannot, so the trigger rejects it.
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
begin
  chosen_language := new.raw_user_meta_data ->> 'language';
  if chosen_language is null or chosen_language not in ('en', 'pt-BR') then
    raise exception 'signup language must be en or pt-BR';
  end if;

  chosen_environment := new.raw_app_meta_data ->> 'environment';
  if chosen_environment is null or chosen_environment not in ('local', 'production') then
    raise exception 'signup environment must be local or production';
  end if;

  insert into public.profiles (id, language, is_admin, email, environment)
  values (new.id, chosen_language, false, new.email, chosen_environment);

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
