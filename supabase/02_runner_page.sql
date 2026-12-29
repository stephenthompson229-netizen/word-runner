-- What anybody may see about a runner on the leaderboard: trophies, medals, training and kit.
-- It leaves out questions answered, topic scores and points, and gives nothing for a runner who is hidden or was reset.
create or replace function public.wr_card(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_object_agg(key, value) from jsonb_each(data) where key = any (array[
      'v','rounds','tens','nines','beach','beachTop','beachRuns','olyTop','crossTop','twoTop','mileTop','train','award','streak',
      'body','vest','short','tier','shoe','design','glass','glassC','hat','hatC','sock','wrist','ear','pack']))
    || jsonb_build_object('id', id, 'name', name, 'results', results, 'parkruns', case when jsonb_typeof(data->'races') = 'array' then jsonb_array_length(data->'races') else 0 end, 'seen_at', updated_at)
  from wr.runners where id = p_id and not hidden and not gone;
$$;
revoke all on function public.wr_card(text) from public;
grant execute on function public.wr_card(text) to anon;
