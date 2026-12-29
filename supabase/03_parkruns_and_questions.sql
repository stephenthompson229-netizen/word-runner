-- Every result at one parkrun, from everybody who shows themselves on the leaderboard.
create or replace function public.wr_course(p_course text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, race_id, t, at)), '[]') from
    (select r.id, r.name, x->'id' as race_id, x->'t' as t, x->'at' as at
       from wr.runners r, lateral jsonb_array_elements(case when jsonb_typeof(r.data->'races') = 'array' then r.data->'races' else '[]'::jsonb end) x
      where not r.hidden and not r.gone and x->>'c' = p_course and jsonb_typeof(x->'t') = 'number' and jsonb_typeof(x->'at') = 'number'
      order by x->'t', x->'at' limit 3000) q;
$$;

-- How many questions a runner has answered, and how many were right first time. Never which questions or topics.
create or replace function wr.answers(p_data jsonb)
returns integer[] language sql immutable set search_path = '' as $$
  select array[coalesce(sum((v->>1)::numeric), 0), coalesce(sum((v->>0)::numeric), 0)]::integer[]
    from jsonb_each(case when jsonb_typeof(p_data->'st') = 'object' then p_data->'st' else '{}'::jsonb end) e(k, v)
   where jsonb_typeof(v) = 'array' and case when jsonb_typeof(v->0) = 'number' and jsonb_typeof(v->1) = 'number'
     then (v->>0)::numeric between 0 and 100000 and (v->>1)::numeric between 0 and 100000 and (v->>0)::numeric <= (v->>1)::numeric else false end;
$$;
create or replace function public.wr_quiz()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, a[1], a[2])), '[]') from
    (select id, name, wr.answers(data) as a from wr.runners where not hidden and not gone order by updated_at desc limit 500) q where a[1] > 0;
$$;
revoke all on function public.wr_course(text), public.wr_quiz(), wr.answers(jsonb) from public;
grant execute on function public.wr_course(text), public.wr_quiz() to anon;
