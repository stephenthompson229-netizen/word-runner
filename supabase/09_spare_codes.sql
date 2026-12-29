-- A spare code opens the same runner as the first one. The owner of the game adds one when somebody has lost theirs:
--   insert into wr.spares (key_hash, id) values (sha256(convert_to('THE12LETTERS', 'UTF8')), 'the runner id');
create table if not exists wr.spares (
  key_hash bytea primary key,
  id text not null references wr.runners(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table wr.spares enable row level security;

create or replace function wr.opens(p_id text, p_key text)
returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from wr.runners where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')))
      or exists (select 1 from wr.spares where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')));
$$;
revoke all on function wr.opens(text, text) from public;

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

create or replace function public.wr_load(p_key text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with k as (select pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8')) as h)
  select case when r.gone then jsonb_build_object('id', r.id, 'gone', true) else jsonb_build_object('id', r.id, 'ver', r.ver, 'data', r.data) end
  from wr.runners r, k where r.key_hash = k.h or r.id = (select s.id from wr.spares s where s.key_hash = k.h) limit 1;
$$;

create or replace function public.wr_remove(p_id text, p_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if wr.opens(p_id, p_key) then
    update wr.runners set gone = true, data = null, results = '[]', updated_at = now() where id = p_id;
    delete from wr.copies where id = p_id; delete from wr.photos where id = p_id;
  end if;
  return true;
end $$;

create or replace function public.wr_photo_set(p_id text, p_key text, p_pic text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not wr.opens(p_id, p_key) or not exists (select 1 from wr.runners where id = p_id and not gone) then return false; end if;
  if p_pic is null then delete from wr.photos where id = p_id; return true; end if;
  if length(p_pic) > 60000 or p_pic !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' then return false; end if;
  insert into wr.photos (id, pic) values (p_id, p_pic) on conflict (id) do update set pic = excluded.pic, updated_at = pg_catalog.clock_timestamp();
  return true;
end $$;
