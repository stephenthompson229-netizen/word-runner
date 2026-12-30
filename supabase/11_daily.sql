-- The daily quiz race: how many questions everybody got right first time on each of the last seven days.
-- p_day is the player's own date, as days since 1 January 1970. The game counts each day itself (data.dq: day -> [right, answered]).
-- wr.copies holds each runner as they were before their first save of a day, so the difference between two copies is also a count. Whichever has seen more questions is used.
create or replace function public.wr_days(p_day integer)
returns jsonb language sql stable security definer set search_path = '' as $$
  with span as (select least(greatest(coalesce(p_day, 0), current_date - date '1970-01-01' - 1), current_date - date '1970-01-01' + 1) as top),
  s as (select id, name, data from wr.shown() order by updated_at desc limit 500),
  marks as (select c.id, c.day - date '1970-01-01' as d, wr.answers(c.data) as a from wr.copies c join s on s.id = c.id, span where c.day - date '1970-01-01' >= span.top - 6),
  steps as (select m.id, m.d, m.a, coalesce(lead(m.a) over (partition by m.id order by m.d), wr.answers(s.data)) as z from marks m join s on s.id = m.id),
  counts as (
    select id, d, greatest(z[2] - a[2], 0) as ok, greatest(z[1] - a[1], 0) as n from steps
    union all
    select s.id, k::integer, (v->>0)::integer, (v->>1)::integer
      from s, lateral jsonb_each(case when jsonb_typeof(s.data->'dq') = 'object' then s.data->'dq' else '{}'::jsonb end) e(k, v)
     where k ~ '^[0-9]{5}$' and v::text ~ '^\[[0-9]{1,4}, [0-9]{1,4}\]$'),
  best as (select distinct on (id, d) id, d, ok, n from counts, span where d between span.top - 6 and span.top and n > 0 and ok <= n order by id, d, n desc, ok desc)
  select coalesce(jsonb_agg(jsonb_build_array(q.id, s.name, q.days)), '[]')
    from (select id, jsonb_object_agg(d::text, jsonb_build_array(ok, n)) as days from best group by id) q join s on s.id = q.id;
$$;
revoke all on function public.wr_days(integer) from public;
grant execute on function public.wr_days(integer) to anon;
