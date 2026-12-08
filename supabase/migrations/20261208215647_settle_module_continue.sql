-- One Continue on the last card of the last topic.
-- The 90% line is counted here, then the card is finished or the module
-- rows are deleted, in this same transaction.
-- Specs: specs/04-progress-and-scoring.md, specs/12-data-model.md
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
  v_updated integer;
  v_topics jsonb;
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
    delete from public.progress p
    where p.user_id = p_user_id
      and p.card_id in (
        select c.id
        from public.cards c
        join public.topics t on t.id = c.topic_id
        where t.module_id = v_module_id
      );

    delete from public.topic_progress tp
    where tp.user_id = p_user_id
      and tp.topic_id in (
        select t.id
        from public.topics t
        where t.module_id = v_module_id
      );

    v_wiped := true;
  end if;

  return jsonb_build_object(
    'wiped', v_wiped,
    'passed', v_passed,
    'total', v_total,
    'clean', v_clean,
    'topics', v_topics
  );
end;
$$;

revoke all on function public.settle_module_continue(uuid, text, boolean)
  from public, anon, authenticated;

grant execute on function public.settle_module_continue(uuid, text, boolean)
  to service_role;

comment on function public.settle_module_continue(uuid, text, boolean) is
  'Finish the last card of the last topic, or delete that module''s progress, in one transaction. Service role only.';
