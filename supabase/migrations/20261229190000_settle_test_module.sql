-- Dev helper for the topics page: fill a module with progress so the last
-- Continue passes or fails.
-- Specs: specs/04-progress-and-scoring.md, specs/12-data-model.md
-- The service-role key calls this. The browser cannot.
--
-- It writes the same rows a student would have produced:
--   * every card before the module's last card is finished;
--   * each exercise card is passed, with first_run_clean set to p_pass.
-- The module's last card stays open, so its Continue is the first open card and
-- the settle allows it. When that last card is an exercise it still needs a
-- pass for the settle, so a passed-but-not-finished row is written.
-- With p_pass true every exercise counts as a clean first try, so the 90% line
-- is met and the Continue completes the module. With p_pass false no exercise
-- counts as clean, so the Continue misses and the module restarts. A module
-- with no exercise cards is always complete, so p_pass false cannot miss it.
-- topic_progress is raised to each topic's last card so the last card opens.

create or replace function public.settle_test_module(
  p_user_id uuid,
  p_module_id text,
  p_pass boolean
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_placeholder constant text := '// seeded by the topics-page helper';
  v_last_topic_id text;
  v_last_card_id text;
  v_last_card_type text;
  v_written integer := 0;
  v_count integer := 0;
begin
  if p_user_id is null or p_module_id is null then
    return 0;
  end if;

  select t.id
    into v_last_topic_id
  from public.topics t
  where t.module_id = p_module_id
  order by t.sort_order desc, t.id desc
  limit 1;

  if v_last_topic_id is null then
    return 0;
  end if;

  select c.id, c.card_type
    into v_last_card_id, v_last_card_type
  from public.cards c
  where c.topic_id = v_last_topic_id
  order by c.sort_order desc, c.id desc
  limit 1;

  if v_last_card_id is null then
    return 0;
  end if;

  -- Start from a clean slate for this module. The progress guard forbids
  -- changing first_run_clean on an update, so the rows are replaced, not
  -- updated. This also keeps the helper repeatable.
  delete from public.progress p
  where p.user_id = p_user_id
    and p.card_id in (
      select c.id
      from public.cards c
      join public.topics t on t.id = c.topic_id
      where t.module_id = p_module_id
    );

  -- Theory cards before the last card: finished, no score.
  insert into public.progress (user_id, card_id, finished)
  select p_user_id, c.id, true
  from public.cards c
  join public.topics t on t.id = c.topic_id
  where t.module_id = p_module_id
    and c.card_type = 'theory'
    and c.id <> v_last_card_id;
  get diagnostics v_count = row_count;
  v_written := v_written + v_count;

  -- Exercise cards before the last card: passed and finished. first_run_clean
  -- follows p_pass, so the 90% line lands on the side that was asked for.
  insert into public.progress (
    user_id, card_id, passed, first_run_clean, attempt_count, passing_code, finished
  )
  select p_user_id, c.id, true, coalesce(p_pass, false), 1, v_placeholder, true
  from public.cards c
  join public.topics t on t.id = c.topic_id
  where t.module_id = p_module_id
    and c.card_type = 'exercise'
    and c.id <> v_last_card_id;
  get diagnostics v_count = row_count;
  v_written := v_written + v_count;

  -- The last card stays open for the student's Continue. An exercise last card
  -- needs a pass so the settle allows the Continue, but it is not finished.
  if v_last_card_type = 'exercise' then
    insert into public.progress (
      user_id, card_id, passed, first_run_clean, attempt_count, passing_code, finished
    )
    values (
      p_user_id, v_last_card_id, true, coalesce(p_pass, false), 1, v_placeholder, false
    );
    v_written := v_written + 1;
  end if;

  -- Open the last card in each topic so the last card is reachable.
  insert into public.topic_progress (user_id, topic_id, reached_index)
  select p_user_id, t.id, greatest(count(c.id) - 1, 0)
  from public.topics t
  left join public.cards c on c.topic_id = t.id
  where t.module_id = p_module_id
  group by t.id
  on conflict (user_id, topic_id)
    do update set reached_index =
      greatest(public.topic_progress.reached_index, excluded.reached_index);

  return v_written;
end;
$$;

revoke all on function public.settle_test_module(uuid, text, boolean)
  from public, anon, authenticated;

grant execute on function public.settle_test_module(uuid, text, boolean)
  to service_role;

comment on function public.settle_test_module(uuid, text, boolean) is
  'Dev helper for the topics page. Fills a module with progress so its last Continue passes when p_pass is true and misses when it is false. Service role only.';
