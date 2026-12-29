-- A miss on the last card of the last topic keeps the module's theory cards.
-- Recreates public.settle_module_continue (latest definition 20261229181552).
-- Specs: specs/04-progress-and-scoring.md, specs/12-data-model.md
--
-- Only the miss branch changes. A pass and a repeat Continue are unchanged.
-- Before, a miss deleted every `progress` row for the module and every
-- `topic_progress` row for its topics, so the module restarted as a first visit.
-- Now a miss:
--   * deletes the module's `progress` rows for its EXERCISE cards only;
--   * writes the module's THEORY cards back as finished, so the student does not
--     re-read theory on the next attempt;
--   * raises each topic's `topic_progress.reached_index` to the last finished
--     card from the start of that topic (a never-lowering upsert), so the topic
--     bars reflect the kept theory;
--   * returns the reached indexes it left under `reached`, so the client shows
--     the same bars the transaction wrote; and
--   * raises `module_progress.attempt` by 1, as before.
-- theory rows are scoreless, which the progress guard already allows.
-- The service-role key calls this. The browser cannot.

create or replace function public.settle_module_continue(
  p_user_id uuid,
  p_card_id text,
  p_admin boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_module_id text;
  v_topic_id text;
  v_card_type text;
  v_last_topic_id text;
  v_last_card_id text;
  v_first_open text;
  v_already boolean;
  v_allowed boolean;
  v_total integer;
  v_clean integer;
  v_passed boolean;
  v_wiped boolean := false;
  v_attempt integer;
  v_updated integer;
  v_topics jsonb;
  v_reached jsonb;
begin
  if p_user_id is null or p_card_id is null or length(btrim(p_card_id)) = 0 then
    return null;
  end if;

  select t.module_id, c.topic_id, c.card_type
    into v_module_id, v_topic_id, v_card_type
  from public.cards c
  join public.topics t on t.id = c.topic_id
  where c.id = p_card_id;

  if v_module_id is null then
    return null;
  end if;

  perform 1 from (
    select t.id
    from public.topics t
    where t.module_id = v_module_id
    order by t.id
    for update
  ) locked_topics;

  perform 1 from (
    select c.id
    from public.cards c
    join public.topics t on t.id = c.topic_id
    where t.module_id = v_module_id
    order by c.id
    for update of c
  ) locked_cards;

  perform 1 from (
    select p.card_id
    from public.progress p
    where p.user_id = p_user_id
      and p.card_id in (
        select c.id
        from public.cards c
        join public.topics t on t.id = c.topic_id
        where t.module_id = v_module_id
      )
    order by p.card_id
    for update
  ) locked_progress;

  perform 1 from (
    select tp.topic_id
    from public.topic_progress tp
    where tp.user_id = p_user_id
      and tp.topic_id in (
        select t.id
        from public.topics t
        where t.module_id = v_module_id
      )
    order by tp.topic_id
    for update
  ) locked_reached;

  perform 1 from (
    select mp.module_id
    from public.module_progress mp
    where mp.user_id = p_user_id
      and mp.module_id = v_module_id
    for update
  ) locked_module;

  select t.module_id, c.topic_id, c.card_type
    into v_module_id, v_topic_id, v_card_type
  from public.cards c
  join public.topics t on t.id = c.topic_id
  where c.id = p_card_id;

  if v_module_id is null or v_card_type not in ('theory', 'exercise') then
    return null;
  end if;

  select t.id
    into v_last_topic_id
  from public.topics t
  where t.module_id = v_module_id
  order by t.sort_order desc, t.id desc
  limit 1;

  select c.id
    into v_last_card_id
  from public.cards c
  where c.topic_id = v_topic_id
  order by c.sort_order desc, c.id desc
  limit 1;

  if v_last_topic_id is distinct from v_topic_id
    or v_last_card_id is distinct from p_card_id then
    return null;
  end if;

  select exists (
    select 1
    from public.progress p
    where p.user_id = p_user_id
      and p.card_id = p_card_id
      and p.finished
  )
    into v_already;

  if not v_already then
    select c.id
      into v_first_open
    from public.cards c
    where c.topic_id = v_topic_id
      and not exists (
        select 1
        from public.progress p
        where p.user_id = p_user_id
          and p.card_id = c.id
          and p.finished
      )
    order by c.sort_order, c.id
    limit 1;

    v_allowed := v_first_open = p_card_id and (
      coalesce(p_admin, false)
      or not exists (
        select 1
        from public.topics earlier
        where earlier.module_id = v_module_id
          and (earlier.sort_order, earlier.id) < (
            select current_topic.sort_order, current_topic.id
            from public.topics current_topic
            where current_topic.id = v_topic_id
          )
          and (
            not exists (
              select 1
              from public.cards c
              where c.topic_id = earlier.id
            )
            or exists (
              select 1
              from public.cards c
              where c.topic_id = earlier.id
                and not exists (
                  select 1
                  from public.progress p
                  where p.user_id = p_user_id
                    and p.card_id = c.id
                    and p.finished
                )
            )
          )
      )
    );

    if not v_allowed then
      return null;
    end if;

    if v_card_type = 'exercise' and not exists (
      select 1
      from public.progress p
      where p.user_id = p_user_id
        and p.card_id = p_card_id
        and p.passed is true
    ) then
      return null;
    end if;
  end if;

  select count(c.id)::integer,
         count(c.id) filter (where p.first_run_clean is true)::integer
    into v_total, v_clean
  from public.cards c
  join public.topics t on t.id = c.topic_id
  left join public.progress p
    on p.card_id = c.id
   and p.user_id = p_user_id
  where t.module_id = v_module_id
    and c.card_type = 'exercise';

  -- Same line as modulePassLine: ceil(total * 0.9), via integer math.
  v_passed := v_clean >= ((v_total * 9 + 9) / 10);

  select coalesce(jsonb_agg(topic_score.item order by topic_score.sort_order, topic_score.id), '[]'::jsonb)
    into v_topics
  from (
    select t.sort_order,
           t.id,
           jsonb_build_object(
             'topicId', t.id,
             'nameEn', t.name_en,
             'namePtBr', t.name_pt_br,
             'total', count(c.id),
             'clean', count(c.id) filter (where p.first_run_clean is true)
           ) as item
    from public.topics t
    join public.cards c
      on c.topic_id = t.id
     and c.card_type = 'exercise'
    left join public.progress p
      on p.card_id = c.id
     and p.user_id = p_user_id
    where t.module_id = v_module_id
    group by t.sort_order, t.id, t.name_en, t.name_pt_br
  ) topic_score;

  -- The attempt to report is whatever the row says now. Read it before the write
  -- so a pass or a repeat Continue on a finished card reports the real attempt
  -- instead of falling back to 1. Only a miss writes the row below.
  select mp.attempt
    into v_attempt
  from public.module_progress mp
  where mp.user_id = p_user_id
    and mp.module_id = v_module_id;

  if v_already then
    v_wiped := false;
  elsif v_passed then
    if v_card_type = 'theory' then
      insert into public.progress (user_id, card_id, finished)
      values (p_user_id, p_card_id, true)
      on conflict (user_id, card_id) do nothing;
    else
      update public.progress
         set finished = true
       where user_id = p_user_id
         and card_id = p_card_id
         and passed is true;
      get diagnostics v_updated = row_count;
      if v_updated = 0 then
        return null;
      end if;
    end if;
  else
    -- A miss wipes the module's exercise work only.
    delete from public.progress p
    where p.user_id = p_user_id
      and p.card_id in (
        select c.id
        from public.cards c
        join public.topics t on t.id = c.topic_id
        where t.module_id = v_module_id
          and c.card_type = 'exercise'
      );

    -- Keep the module's theory cards finished, so the next attempt does not
    -- re-read them. A theory row is scoreless, which the guard allows.
    insert into public.progress (user_id, card_id, finished)
    select p_user_id, c.id, true
    from public.cards c
    join public.topics t on t.id = c.topic_id
    where t.module_id = v_module_id
      and c.card_type = 'theory'
    on conflict (user_id, card_id) do nothing;

    -- The topic bars follow the kept theory. Raise each topic's reached_index to
    -- the last finished card from the start of that topic. The upsert never
    -- lowers an existing value, so the topic_progress guard is respected.
    with ordered as (
      select t.id as topic_id,
             c.id as card_id,
             row_number() over (partition by t.id order by c.sort_order, c.id) - 1 as idx
      from public.topics t
      join public.cards c on c.topic_id = t.id
      where t.module_id = v_module_id
    ),
    reached as (
      select o.topic_id,
             min(o.idx) filter (
               where not exists (
                 select 1
                 from public.progress p
                 where p.user_id = p_user_id
                   and p.card_id = o.card_id
                   and p.finished
               )
             ) as first_unfinished,
             max(o.idx) as last_idx
      from ordered o
      group by o.topic_id
    )
    insert into public.topic_progress (user_id, topic_id, reached_index)
    select p_user_id,
           r.topic_id,
           coalesce(r.first_unfinished - 1, r.last_idx)
    from reached r
    where coalesce(r.first_unfinished - 1, r.last_idx) >= 1
    on conflict (user_id, topic_id)
      do update set reached_index =
        greatest(public.topic_progress.reached_index, excluded.reached_index);

    -- Report the reached indexes the miss left, so the client shows the same
    -- bars the transaction wrote instead of recomputing the boundary rule.
    select coalesce(
             jsonb_agg(
               jsonb_build_object('topicId', tp.topic_id, 'index', tp.reached_index)
               order by tp.topic_id
             ),
             '[]'::jsonb
           )
      into v_reached
    from public.topic_progress tp
    where tp.user_id = p_user_id
      and tp.topic_id in (
        select t.id
        from public.topics t
        where t.module_id = v_module_id
      );

    -- A miss keeps the module attempt row and raises the attempt by 1.
    -- A module with no row is attempt 1, so its next attempt becomes 2.
    insert into public.module_progress (user_id, module_id, attempt)
    values (p_user_id, v_module_id, 2)
    on conflict (user_id, module_id)
      do update set attempt = public.module_progress.attempt + 1
    returning attempt into v_attempt;

    v_wiped := true;
  end if;

  if v_attempt is null then
    v_attempt := 1;
  end if;

  return jsonb_build_object(
    'wiped', v_wiped,
    'passed', v_passed,
    'total', v_total,
    'clean', v_clean,
    'attempt', v_attempt,
    'topics', v_topics,
    'reached', coalesce(v_reached, '[]'::jsonb)
  );
end;
$$;

revoke all on function public.settle_module_continue(uuid, text, boolean)
  from public, anon, authenticated;

grant execute on function public.settle_module_continue(uuid, text, boolean)
  to service_role;

comment on function public.settle_module_continue(uuid, text, boolean) is
  'Finish the last card of the last topic, or, on a miss, delete the module''s exercise progress, keep its theory cards finished, raise the topic reached indexes, and raise its module attempt, in one transaction. Service role only.';

