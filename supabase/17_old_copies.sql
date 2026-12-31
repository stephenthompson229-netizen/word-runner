-- An old copy of a runner is left out of the leaderboards, even when the original has got much better since.
-- A copy names its original in "from", and shares at least one race with it. This looked for that race in "results", which only has the best at each parkrun and the last ten.
-- Somebody who has beaten all of those has none left to share, and the old copy came back. Now it looks through every race that they have run.
-- As before, a copy that has got further than the original stays, and nothing is deleted.
create or replace function wr.shown()
returns setof wr.runners language sql stable set search_path = '' as $$
  select r.* from wr.runners r where not r.hidden and not r.gone and not wr.off_board(r.id) and not exists (
    select 1 from wr.runners o where o.id = r.data->>'from' and o.id <> r.id and not o.gone
      and case when jsonb_typeof(o.data->'rounds') = 'number' and jsonb_typeof(r.data->'rounds') = 'number' then (o.data->>'rounds')::numeric >= (r.data->>'rounds')::numeric else true end
      and exists (
        select 1 from jsonb_array_elements(case when jsonb_typeof(o.data->'races') = 'array' then o.data->'races' else '[]'::jsonb end) a
          join jsonb_array_elements(case when jsonb_typeof(r.data->'races') = 'array' then r.data->'races' else '[]'::jsonb end) b on a->'id' = b->'id'));
$$;
revoke all on function wr.shown() from public;
