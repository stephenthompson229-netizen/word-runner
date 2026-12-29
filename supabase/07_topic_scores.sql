-- A runner's page now also shows how many questions in each topic were right first time: topic -> [right, answered].
create or replace function wr.scores(p_data jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, jsonb_build_array(v->0, v->1)), '{}') from jsonb_each(case when jsonb_typeof(p_data->'st') = 'object' then p_data->'st' else '{}'::jsonb end) e(k, v)
   where jsonb_typeof(v) = 'array' and jsonb_typeof(v->0) = 'number' and jsonb_typeof(v->1) = 'number' and k ~ '^[a-z0-9]{1,20}$';
$$;
revoke all on function wr.scores(jsonb) from public;
create or replace function public.wr_card(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_object_agg(key, value) from jsonb_each(data) where key = any (array[
      'v','rounds','tens','nines','beach','beachTop','beachRuns','olyTop','olyBest','crossTop','crossBest','campTop','twoTop','mileTop','train','award','streak','set',
      'body','vest','short','tier','shoe','design','glass','glassC','hat','hatC','sock','wrist','ear','pack']))
    || jsonb_build_object('id', id, 'name', name, 'results', results, 'parkruns', case when jsonb_typeof(data->'races') = 'array' then jsonb_array_length(data->'races') else 0 end, 'seen_at', updated_at, 'topics', wr.topics(data), 'scores', wr.scores(data))
  from wr.runners where id = p_id and not hidden and not gone;
$$;
revoke all on function public.wr_card(text) from public;
grant execute on function public.wr_card(text) to anon;
