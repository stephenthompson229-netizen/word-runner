-- Every function in the database as it is now. Made by `node tests/run.js build` from the other files here, for reading only: do not change it, and do not run it.
-- To change a function, add a new file with a number after the last one.

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_admin_close(p_token text, p_all boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not wr.admin_ok(p_token) then return true; end if;
  delete from wr.admin_doors where coalesce(p_all, false) or token_hash = pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8'));
  return true;
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_admin_get(p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not wr.admin_ok(p_token) then return '{"error":"out"}'; end if;
  return jsonb_build_object('ver', coalesce((select ver from wr.settings), 0), 'data', coalesce((select data from wr.settings), '{}'),
    'people', coalesce((select jsonb_agg(jsonb_build_array(id, name, hidden, updated_at) order by lower(name), id) from wr.runners where not gone), '[]'));
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_admin_open(p_pass text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a wr.admin;
begin
  if not wr.admin_try() then return '{"error":"wait"}'; end if;
  select * into a from wr.admin;
  if a.pass is null or p_pass is null or octet_length(p_pass) > 72 or extensions.crypt(p_pass, a.pass) <> a.pass then
    update wr.admin set fails = fails + 1, failed_at = now() where one;
    return '{"error":"wrong"}';
  end if;
  update wr.admin set fails = 0 where one;
  return jsonb_build_object('token', wr.admin_new_door());
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_admin_save(p_token text, p_ver integer, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s wr.settings;
begin
  if not wr.admin_ok(p_token) then return '{"error":"out"}'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 60000 then return '{"error":"invalid"}'; end if;
  insert into wr.settings (ver, data) values (0, '{}') on conflict do nothing;
  select * into s from wr.settings for update;
  if s.ver is distinct from p_ver then return '{"error":"changed"}'; end if;
  insert into wr.settings_old (ver, data) values (s.ver, s.data) on conflict do nothing;
  delete from wr.settings_old where ver < s.ver - 200;
  update wr.settings set ver = s.ver + 1, data = p_data, updated_at = now() where one;
  return jsonb_build_object('ok', true, 'ver', s.ver + 1);
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_admin_setup(p_code text, p_pass text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_pass is null or length(p_pass) < 10 or octet_length(p_pass) > 72 then return '{"error":"password"}'; end if;
  if not wr.admin_try() then return '{"error":"wait"}'; end if;
  if p_code is null or not exists (select 1 from wr.admin where setup_hash = pg_catalog.sha256(pg_catalog.convert_to(p_code, 'UTF8')) and setup_until > now()) then
    update wr.admin set fails = fails + 1, failed_at = now() where one;
    return '{"error":"code"}';
  end if;
  update wr.admin set pass = extensions.crypt(p_pass, extensions.gen_salt('bf', 11)), setup_hash = null, setup_until = null, fails = 0 where one;
  delete from wr.admin_doors where until is not null;
  return jsonb_build_object('token', wr.admin_new_door());
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_board()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (
    (select jsonb_build_array(id, name, results) as x from wr.shown() where results <> '[]' order by updated_at desc limit 500)
    union all
    (select jsonb_build_array(id, null, '[]'::jsonb) from wr.runners where hidden or gone or wr.off_board(id) order by updated_at desc limit 500)) t;
$$;

-- From 18_bus.sql. The game may call it.
create or replace function public.wr_card(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_object_agg(key, value) from jsonb_each(data) where key = any (array[
      'v','rounds','tens','nines','beach','beachTop','beachRuns','olyTop','olyBest','crossTop','crossBest','ultraBest','horseTop','horseBest','tubeBest','steamBest','swimBest','busBest','campTop','twoTop','mileTop','train','award','streak','set',
      'body','vest','short','tier','shoe','design','glass','glassC','hat','hatC','sock','wrist','ear','pack']))
    || jsonb_build_object('id', id, 'name', name, 'results', results, 'parkruns', case when jsonb_typeof(data->'races') = 'array' then jsonb_array_length(data->'races') else 0 end, 'seen_at', updated_at, 'topics', wr.topics(data), 'scores', wr.scores(data))
  from wr.runners where id = p_id and not hidden and not gone and not wr.off_board(id);
$$;

-- From 18_bus.sql. The game may call it.
-- Catch the School Bus: the quickest morning, for the challenges list and each runner's page.
create or replace function public.wr_challenges()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, jsonb_strip_nulls(jsonb_build_object('train', data->'train', 'campTop', data->'campTop', 'twoTop', data->'twoTop', 'mileTop', data->'mileTop',
      'olyTop', data->'olyTop', 'olyBest', data->'olyBest', 'crossTop', data->'crossTop', 'crossBest', data->'crossBest', 'beachTop', data->'beachTop', 'ultraBest', data->'ultraBest', 'horseTop', data->'horseTop', 'horseBest', data->'horseBest', 'tubeBest', data->'tubeBest', 'steamBest', data->'steamBest', 'swimBest', data->'swimBest', 'busBest', data->'busBest')))), '[]')
  from (select id, name, data from wr.shown() order by updated_at desc limit 500) r;
$$;

-- From 08_copies.sql. The game may call it.
create or replace function public.wr_course(p_course text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, race_id, t, at)), '[]') from
    (select r.id, r.name, x->'id' as race_id, x->'t' as t, x->'at' as at
       from wr.shown() r, lateral jsonb_array_elements(case when jsonb_typeof(r.data->'races') = 'array' then r.data->'races' else '[]'::jsonb end) x
      where x->>'c' = p_course and jsonb_typeof(x->'t') = 'number' and jsonb_typeof(x->'at') = 'number'
      order by x->'t', x->'at' limit 3000) q;
$$;

-- From 11_daily.sql. The game may call it.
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

-- From 08_copies.sql. The game may call it.
-- Which of these runners are already online, so the game can ask for the personal link instead of making a copy.
create or replace function public.wr_here(p_ids text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(id), '[]') from wr.runners where id = any (p_ids[1:20]) and not gone;
$$;

-- From 09_spare_codes.sql. The game may call it.
create or replace function public.wr_load(p_key text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with k as (select pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')) as h)
  select case when r.gone then jsonb_build_object('id', r.id, 'gone', true) else jsonb_build_object('id', r.id, 'ver', r.ver, 'data', r.data) end
  from wr.runners r, k where r.key_hash = k.h or r.id = (select s.id from wr.spares s where s.key_hash = k.h) limit 1;
$$;

-- From 12_admin.sql. The game may call it.
-- the photos and the page of somebody who is off the leaderboards are left out as well
create or replace function public.wr_photo_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(p.id, floor(extract(epoch from p.updated_at) * 1000)::bigint)), '[]') from wr.photos p join wr.runners r on r.id = p.id where not r.hidden and not r.gone and not wr.off_board(r.id);
$$;

-- From 09_spare_codes.sql. The game may call it.
create or replace function public.wr_photo_set(p_id text, p_key text, p_pic text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not wr.opens(p_id, p_key) or not exists (select 1 from wr.runners where id = p_id and not gone) then return false; end if;
  if p_pic is null then delete from wr.photos where id = p_id; return true; end if;
  if length(p_pic) > 60000 or p_pic !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' then return false; end if;
  insert into wr.photos (id, pic) values (p_id, p_pic) on conflict (id) do update set pic = excluded.pic, updated_at = pg_catalog.clock_timestamp();
  return true;
end $$;

-- From 12_admin.sql. The game may call it.
create or replace function public.wr_photos(p_ids text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(q.id, q.pic)), '[]') from
    (select p.id, p.pic from wr.photos p join wr.runners r on r.id = p.id where p.id = any (p_ids[1:40]) and not r.hidden and not r.gone and not wr.off_board(r.id) limit 40) q;
$$;

-- From 08_copies.sql. The game may call it.
create or replace function public.wr_quiz()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(id, name, a[1], a[2])), '[]') from
    (select id, name, wr.answers(data) as a from wr.shown() order by updated_at desc limit 500) q where a[1] > 0;
$$;

-- From 09_spare_codes.sql. The game may call it.
create or replace function public.wr_remove(p_id text, p_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if wr.opens(p_id, p_key) then
    update wr.runners set gone = true, data = null, results = '[]', updated_at = now() where id = p_id;
    delete from wr.copies where id = p_id; delete from wr.photos where id = p_id;
  end if;
  return true;
end $$;

-- From 09_spare_codes.sql. The game may call it.
create or replace function public.wr_save(p_id text, p_key text, p_ver integer, p_name text, p_results jsonb, p_data jsonb, p_hidden boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r wr.runners; h bytea := pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'));
begin
  if p_id is null or p_id !~ '^r[a-z0-9]{6,20}$' or p_key is null or p_key !~ '^[2-9A-HJKMNP-Z]{12}$'
    or p_name is null or btrim(p_name) = '' or length(p_name) > 16
    or p_results is null or jsonb_typeof(p_results) <> 'array' or length(p_results::text) > 20000
    or p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 250000 or p_data->>'id' is distinct from p_id
  then return '{"error":"invalid"}'; end if;
  select * into r from wr.runners where id = p_id for update;
  if not found then
    if (select count(*) from wr.runners) >= 1000 then return '{"error":"full"}'; end if;
    insert into wr.runners (id, key_hash, name, results, data, hidden) values (p_id, h, p_name, p_results, p_data, coalesce(p_hidden, false)) on conflict do nothing;
    if not found then return '{"busy":true}'; end if;
    return '{"ok":true,"ver":1}';
  end if;
  if not wr.opens(p_id, p_key) then return '{"taken":true}'; end if;
  if r.gone then return '{"gone":true}'; end if;
  if r.ver is distinct from p_ver then return jsonb_build_object('conflict', true, 'ver', r.ver, 'data', r.data); end if;
  insert into wr.copies (id, data) values (p_id, r.data) on conflict do nothing;
  delete from wr.copies where id = p_id and day < current_date - 14;
  update wr.runners set name = p_name, results = p_results, data = p_data, hidden = coalesce(p_hidden, false), ver = r.ver + 1, updated_at = now() where id = p_id;
  return jsonb_build_object('ok', true, 'ver', r.ver + 1);
end $$;

-- From 12_admin.sql. The game may call it.
-- what every player's game reads. People the owner has taken off the leaderboards are left out of it.
create or replace function public.wr_settings()
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select data - 'hide' from wr.settings);
$$;

-- From 12_admin.sql.
-- Supabase refuses an update or a delete that has no "where", so every one here has one
create or replace function wr.admin_new_door()
returns text language plpgsql set search_path = '' as $$
declare t text := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from wr.admin_doors where until < now();
  insert into wr.admin_doors values (pg_catalog.sha256(pg_catalog.convert_to(t, 'UTF8')), now() + interval '30 days');
  return t;
end $$;

-- From 12_admin.sql.
create or replace function wr.admin_ok(p_token text)
returns boolean language sql stable set search_path = '' as $$
  select coalesce(p_token ~ '^[0-9a-f]{64}$' and exists (select 1 from wr.admin_doors where token_hash = pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8')) and until > now()), false);
$$;

-- From 12_admin.sql.
-- after ten wrong tries nobody can try again for fifteen minutes. Browsers that are already signed in carry on.
create or replace function wr.admin_try()
returns boolean language plpgsql set search_path = '' as $$
declare a wr.admin;
begin
  select * into a from wr.admin for update;
  if not found then return false; end if;
  if a.fails >= 10 and a.failed_at > now() - interval '15 minutes' then return false; end if;
  if a.fails >= 10 then update wr.admin set fails = 0 where one; end if;
  return true;
end $$;

-- From 03_parkruns_and_questions.sql.
-- How many questions a runner has answered, and how many were right first time. Never which questions or topics.
create or replace function wr.answers(p_data jsonb)
returns integer[] language sql immutable set search_path = '' as $$
  select array[coalesce(sum((v->>1)::numeric), 0), coalesce(sum((v->>0)::numeric), 0)]::integer[]
    from jsonb_each(case when jsonb_typeof(p_data->'st') = 'object' then p_data->'st' else '{}'::jsonb end) e(k, v)
   where jsonb_typeof(v) = 'array' and case when jsonb_typeof(v->0) = 'number' and jsonb_typeof(v->1) = 'number'
     then (v->>0)::numeric between 0 and 100000 and (v->>1)::numeric between 0 and 100000 and (v->>0)::numeric <= (v->>1)::numeric else false end;
$$;

-- From 12_admin.sql.
create or replace function wr.off_board(p_id text)
returns boolean language sql stable set search_path = '' as $$
  select coalesce((select data->'hide' ? p_id from wr.settings), false);
$$;

-- From 09_spare_codes.sql.
create or replace function wr.opens(p_id text, p_key text)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from wr.runners where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')))
      or exists (select 1 from wr.spares where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')));
$$;

-- From 07_topic_scores.sql.
-- A runner's page now also shows how many questions in each topic were right first time: topic -> [right, answered].
create or replace function wr.scores(p_data jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, jsonb_build_array(v->0, v->1)), '{}') from jsonb_each(case when jsonb_typeof(p_data->'st') = 'object' then p_data->'st' else '{}'::jsonb end) e(k, v)
   where jsonb_typeof(v) = 'array' and jsonb_typeof(v->0) = 'number' and jsonb_typeof(v->1) = 'number' and k ~ '^[a-z0-9]{1,20}$';
$$;

-- From 17_old_copies.sql.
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

-- From 05_topics.sql.
-- A runner's page also shows which question set they are on and how many questions they have answered in each topic. It never gives their score in a topic.
create or replace function wr.topics(p_data jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, v->1), '{}') from jsonb_each(case when jsonb_typeof(p_data->'st') = 'object' then p_data->'st' else '{}'::jsonb end) e(k, v)
   where jsonb_typeof(v) = 'array' and jsonb_typeof(v->1) = 'number' and k ~ '^[a-z0-9]{1,20}$';
$$;
