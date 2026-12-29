-- Word Runner: online saving and the shared leaderboard.
-- The tables sit in a private schema. Players can only reach them through the four functions at the end.
create schema if not exists wr;
revoke all on schema wr from public;

create table if not exists wr.runners (
  id text primary key,
  key_hash bytea not null unique,          -- a fingerprint of the personal code; the code itself is never stored
  name text not null,
  results jsonb not null default '[]',     -- what the leaderboard shows
  data jsonb,                              -- the runner's whole progress
  ver integer not null default 1,
  hidden boolean not null default false,
  gone boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- one older copy of each runner a day, for two weeks, in case something goes wrong
create table if not exists wr.copies (
  id text not null references wr.runners(id) on delete cascade,
  day date not null default current_date,
  data jsonb not null,
  primary key (id, day)
);
alter table wr.runners enable row level security;
alter table wr.copies enable row level security;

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
  if r.key_hash <> h then return '{"taken":true}'; end if;
  if r.gone then return '{"gone":true}'; end if;
  if r.ver is distinct from p_ver then return jsonb_build_object('conflict', true, 'ver', r.ver, 'data', r.data); end if;
  insert into wr.copies (id, data) values (p_id, r.data) on conflict do nothing;
  delete from wr.copies where id = p_id and day < current_date - 14;
  update wr.runners set name = p_name, results = p_results, data = p_data, hidden = coalesce(p_hidden, false), ver = r.ver + 1, updated_at = now() where id = p_id;
  return jsonb_build_object('ok', true, 'ver', r.ver + 1);
end $$;

create or replace function public.wr_load(p_key text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when gone then jsonb_build_object('id', id, 'gone', true) else jsonb_build_object('id', id, 'ver', ver, 'data', data) end
  from wr.runners where key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'));
$$;

create or replace function public.wr_remove(p_id text, p_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update wr.runners set gone = true, data = null, results = '[]', updated_at = now()
    where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'));
  if found then delete from wr.copies where id = p_id; end if;
  return true;
end $$;

create or replace function public.wr_board()
returns jsonb language sql stable security definer set search_path = '' as $$
  -- a runner who is hidden or was reset comes without a name, so the game also drops any older copy of them
  select coalesce(jsonb_agg(jsonb_build_array(id, case when hidden or gone then null else name end, case when hidden or gone then '[]'::jsonb else results end)), '[]') from
    (select * from wr.runners where hidden or gone or results <> '[]' order by updated_at desc limit 500) t;
$$;

revoke all on function public.wr_save(text, text, integer, text, jsonb, jsonb, boolean), public.wr_load(text), public.wr_remove(text, text), public.wr_board() from public;
grant execute on function public.wr_save(text, text, integer, text, jsonb, jsonb, boolean), public.wr_load(text), public.wr_remove(text, text), public.wr_board() to anon;
