-- When an old backup is loaded on a second device, that device gets a copy of the runner under a new id. The copy is left out of the leaderboard
-- unless it has got further than the original. A copy names its original in "from" and shares at least one race with it.
create or replace function wr.shown()
returns setof wr.runners language sql stable set search_path = '' as $$
  select r.* from wr.runners r where not r.hidden and not r.gone and not exists (
    select 1 from wr.runners o where o.id = r.data->>'from' and o.id <> r.id and not o.gone
      and case when jsonb_typeof(o.data->'rounds') = 'number' and jsonb_typeof(r.data->'rounds') = 'number' then (o.data->>'rounds')::numeric >= (r.data->>'rounds')::numeric else true end
      and exists (select 1 from jsonb_array_elements(o.results) a join jsonb_array_elements(r.results) b on a->0 = b->0));
$$;
revoke all on function wr.shown() from public;

create or replace function public.wr_board()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (
    (select jsonb_build_array(id, name, results) as x from wr.shown() where results <> '[]' order by updated_at desc limit 500)
    union all
    (select jsonb_build_array(id, null, '[]'::jsonb) from wr.runners where hidden or gone order by updated_at desc limit 500)) t;
$$;
create or replace function public.wr_quiz()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, a[1], a[2])), '[]') from
    (select id, name, wr.answers(data) as a from wr.shown() order by updated_at desc limit 500) q where a[1] > 0;
$$;
create or replace function public.wr_challenges()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, jsonb_strip_nulls(jsonb_build_object('train', data->'train', 'campTop', data->'campTop', 'twoTop', data->'twoTop', 'mileTop', data->'mileTop',
      'olyTop', data->'olyTop', 'olyBest', data->'olyBest', 'crossTop', data->'crossTop', 'crossBest', data->'crossBest', 'beachTop', data->'beachTop')))), '[]')
  from (select id, name, data from wr.shown() order by updated_at desc limit 500) r;
$$;
create or replace function public.wr_course(p_course text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, race_id, t, at)), '[]') from
    (select r.id, r.name, x->'id' as race_id, x->'t' as t, x->'at' as at
       from wr.shown() r, lateral jsonb_array_elements(case when jsonb_typeof(r.data->'races') = 'array' then r.data->'races' else '[]'::jsonb end) x
      where x->>'c' = p_course and jsonb_typeof(x->'t') = 'number' and jsonb_typeof(x->'at') = 'number'
      order by x->'t', x->'at' limit 3000) q;
$$;
-- Which of these runners are already online, so the game can ask for the personal link instead of making a copy.
create or replace function public.wr_here(p_ids text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(id), '[]') from wr.runners where id = any (p_ids[1:20]) and not gone;
$$;
revoke all on function public.wr_board(), public.wr_quiz(), public.wr_challenges(), public.wr_course(text), public.wr_here(text[]) from public;
grant execute on function public.wr_board(), public.wr_quiz(), public.wr_challenges(), public.wr_course(text), public.wr_here(text[]) to anon;
