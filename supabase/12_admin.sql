-- The admin page (admin.html): one owner, who chooses their own password and can change the game's settings.
-- Everything is checked here, in the database. The page itself is public, but it can do nothing without a valid door pass.
-- To hand out a new set-up link (for example when the password is forgotten), run this with a long random code:
--   insert into wr.admin (one, setup_hash, setup_until) values (true, sha256(convert_to('THE CODE', 'UTF8')), now() + interval '7 days')
--   on conflict (one) do update set setup_hash = excluded.setup_hash, setup_until = excluded.setup_until;
-- and open admin.html#setup=THE CODE
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists wr.admin (
  one boolean primary key default true check (one),
  setup_hash bytea,              -- a fingerprint of the set-up code. It works once
  setup_until timestamptz,
  pass text,                     -- the password, hashed with bcrypt
  fails integer not null default 0,
  failed_at timestamptz
);
create table if not exists wr.admin_doors (
  token_hash bytea primary key,  -- a fingerprint of the pass kept by a signed-in browser
  until timestamptz not null
);
create table if not exists wr.settings (
  one boolean primary key default true check (one),
  ver integer not null default 1,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
-- every earlier version, in case something has to be put back
create table if not exists wr.settings_old (
  ver integer primary key,
  data jsonb not null,
  at timestamptz not null default now()
);
alter table wr.admin enable row level security;
alter table wr.admin_doors enable row level security;
alter table wr.settings enable row level security;
alter table wr.settings_old enable row level security;

-- Supabase refuses an update or a delete that has no "where", so every one here has one
create or replace function wr.admin_new_door()
returns text language plpgsql set search_path = '' as $$
declare t text := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from wr.admin_doors where until < now();
  insert into wr.admin_doors values (pg_catalog.sha256(pg_catalog.convert_to(t, 'UTF8')), now() + interval '30 days');
  return t;
end $$;
create or replace function wr.admin_ok(p_token text)
returns boolean language sql stable set search_path = '' as $$
  select coalesce(p_token ~ '^[0-9a-f]{64}$' and exists (select 1 from wr.admin_doors where token_hash = pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8')) and until > now()), false);
$$;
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

create or replace function public.wr_admin_get(p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not wr.admin_ok(p_token) then return '{"error":"out"}'; end if;
  return jsonb_build_object('ver', coalesce((select ver from wr.settings), 0), 'data', coalesce((select data from wr.settings), '{}'),
    'people', coalesce((select jsonb_agg(jsonb_build_array(id, name, hidden, updated_at) order by lower(name), id) from wr.runners where not gone), '[]'));
end $$;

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

create or replace function public.wr_admin_close(p_token text, p_all boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not wr.admin_ok(p_token) then return true; end if;
  delete from wr.admin_doors where coalesce(p_all, false) or token_hash = pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8'));
  return true;
end $$;

-- what every player's game reads. People the owner has taken off the leaderboards are left out of it.
create or replace function public.wr_settings()
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select data - 'hide' from wr.settings);
$$;

create or replace function wr.off_board(p_id text)
returns boolean language sql stable set search_path = '' as $$
  select coalesce((select data->'hide' ? p_id from wr.settings), false);
$$;
create or replace function wr.shown()
returns setof wr.runners language sql stable set search_path = '' as $$
  select r.* from wr.runners r where not r.hidden and not r.gone and not wr.off_board(r.id) and not exists (
    select 1 from wr.runners o where o.id = r.data->>'from' and o.id <> r.id and not o.gone
      and case when jsonb_typeof(o.data->'rounds') = 'number' and jsonb_typeof(r.data->'rounds') = 'number' then (o.data->>'rounds')::numeric >= (r.data->>'rounds')::numeric else true end
      and exists (select 1 from jsonb_array_elements(o.results) a join jsonb_array_elements(r.results) b on a->0 = b->0));
$$;
create or replace function public.wr_board()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from (
    (select jsonb_build_array(id, name, results) as x from wr.shown() where results <> '[]' order by updated_at desc limit 500)
    union all
    (select jsonb_build_array(id, null, '[]'::jsonb) from wr.runners where hidden or gone or wr.off_board(id) order by updated_at desc limit 500)) t;
$$;

-- the photos and the page of somebody who is off the leaderboards are left out as well
create or replace function public.wr_photo_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(p.id, floor(extract(epoch from p.updated_at) * 1000)::bigint)), '[]') from wr.photos p join wr.runners r on r.id = p.id where not r.hidden and not r.gone and not wr.off_board(r.id);
$$;
create or replace function public.wr_photos(p_ids text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(q.id, q.pic)), '[]') from
    (select p.id, p.pic from wr.photos p join wr.runners r on r.id = p.id where p.id = any (p_ids[1:40]) and not r.hidden and not r.gone and not wr.off_board(r.id) limit 40) q;
$$;
create or replace function public.wr_card(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_object_agg(key, value) from jsonb_each(data) where key = any (array[
      'v','rounds','tens','nines','beach','beachTop','beachRuns','olyTop','olyBest','crossTop','crossBest','ultraBest','campTop','twoTop','mileTop','train','award','streak','set',
      'body','vest','short','tier','shoe','design','glass','glassC','hat','hatC','sock','wrist','ear','pack']))
    || jsonb_build_object('id', id, 'name', name, 'results', results, 'parkruns', case when jsonb_typeof(data->'races') = 'array' then jsonb_array_length(data->'races') else 0 end, 'seen_at', updated_at, 'topics', wr.topics(data), 'scores', wr.scores(data))
  from wr.runners where id = p_id and not hidden and not gone and not wr.off_board(id);
$$;

revoke all on function wr.admin_new_door(), wr.admin_ok(text), wr.admin_try(), wr.off_board(text), wr.shown() from public;
revoke all on function public.wr_admin_setup(text, text), public.wr_admin_open(text), public.wr_admin_get(text), public.wr_admin_save(text, integer, jsonb), public.wr_admin_close(text, boolean), public.wr_settings(), public.wr_board() from public;
grant execute on function public.wr_admin_setup(text, text), public.wr_admin_open(text), public.wr_admin_get(text), public.wr_admin_save(text, integer, jsonb), public.wr_admin_close(text, boolean), public.wr_settings(), public.wr_board() to anon;

-- the first settings: the holiday sale that was already in settings.js
insert into wr.settings (ver, data) values (1, '{"v":1,"days":{"2026-12-30":{"name":"Holiday sale","all":20,"off":{"ultra":50},"star":""},"2026-12-31":{"name":"","all":0,"off":{"cross":50},"star":""}}}') on conflict do nothing;
