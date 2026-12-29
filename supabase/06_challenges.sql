-- How everybody has done in the big challenges, for the Challenges part of the leaderboard.
create or replace function public.wr_challenges()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, jsonb_strip_nulls(jsonb_build_object('train', data->'train', 'campTop', data->'campTop', 'twoTop', data->'twoTop', 'mileTop', data->'mileTop',
      'olyTop', data->'olyTop', 'olyBest', data->'olyBest', 'crossTop', data->'crossTop', 'crossBest', data->'crossBest', 'beachTop', data->'beachTop')))), '[]')
  from (select id, name, data from wr.runners where not hidden and not gone order by updated_at desc limit 500) r;
$$;
create or replace function public.wr_card(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_object_agg(key, value) from jsonb_each(data) where key = any (array[
      'v','rounds','tens','nines','beach','beachTop','beachRuns','olyTop','olyBest','crossTop','crossBest','campTop','twoTop','mileTop','train','award','streak','set',
      'body','vest','short','tier','shoe','design','glass','glassC','hat','hatC','sock','wrist','ear','pack']))
    || jsonb_build_object('id', id, 'name', name, 'results', results, 'parkruns', case when jsonb_typeof(data->'races') = 'array' then jsonb_array_length(data->'races') else 0 end, 'seen_at', updated_at, 'topics', wr.topics(data))
  from wr.runners where id = p_id and not hidden and not gone;
$$;
revoke all on function public.wr_challenges(), public.wr_card(text) from public;
grant execute on function public.wr_challenges(), public.wr_card(text) to anon;
