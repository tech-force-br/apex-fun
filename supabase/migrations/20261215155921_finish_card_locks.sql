-- Continue finishes a theory card, or a passed exercise.
-- Fixes two gaps in 20261208235055_finish_card:
--   1. Lock the module's topic_progress rows too, so this function uses the same
--      row-lock set as settle_module_continue. A Continue on the last card and a
--      Continue on another card in the module then serialize against each other.
--   2. A theory card reports success only when its stored row is finished. A
--      pre-existing row that read finished = false is now made finished first.
-- Specs: specs/04-progress-and-scoring.md, specs/05-cards-and-navigation.md, specs/12-data-model.md
-- The service-role key calls this. The browser cannot.

create or replace function public.finish_card(
  p_user_id uuid,
  p_card_id text,
  p_admin boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_module_id text;
  v_topic_id text;
  v_card_type text;
  v_first_open text;
  v_already boolean;
  v_allowed boolean;
  v_updated integer;
begin
  if p_user_id is null or p_card_id is null or length(btrim(p_card_id)) = 0 then
    return false;
  end if;

  select t.module_id, c.topic_id, c.card_type
    into v_module_id, v_topic_id, v_card_type
  from public.cards c
  join public.topics t on t.id = c.topic_id
  where c.id = p_card_id;

  if v_module_id is null then
    return false;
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

  -- Same row-lock set as settle_module_continue, so a Continue on the last card
  -- and a Continue on another card in the module serialize against each other.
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
    return false;
  end if;

  select exists (
    select 1
    from public.progress p
    where p.user_id = p_user_id
      and p.card_id = p_card_id
      and p.finished
  )
    into v_already;

  if v_already then
    return true;
  end if;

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

  -- A student can finish only the first unfinished card, after every earlier
  -- topic is complete. The owner can finish the first unfinished card of any topic.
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
    return false;
  end if;

  if v_card_type = 'theory' then
    insert into public.progress (user_id, card_id, finished)
    values (p_user_id, p_card_id, true)
    on conflict (user_id, card_id) do nothing;

    -- A pre-existing row could still read finished = false. Make the card
    -- finished, then report success only when the stored row agrees.
    update public.progress
       set finished = true
     where user_id = p_user_id
       and card_id = p_card_id
       and finished is distinct from true;

    return exists (
      select 1
      from public.progress p
      where p.user_id = p_user_id
        and p.card_id = p_card_id
        and p.finished
    );
  end if;

  update public.progress
     set finished = true
   where user_id = p_user_id
     and card_id = p_card_id
     and passed is true;
  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

revoke all on function public.finish_card(uuid, text, boolean)
  from public, anon, authenticated;

grant execute on function public.finish_card(uuid, text, boolean)
  to service_role;

comment on function public.finish_card(uuid, text, boolean) is
  'Finish the current card when the study locks allow it. Service role only.';
