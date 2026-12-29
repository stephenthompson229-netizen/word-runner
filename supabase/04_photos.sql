-- Small photos that players have chosen to show to everybody. Only somebody with the runner's personal code can add or remove one.
create table if not exists wr.photos (
  id text primary key references wr.runners(id) on delete cascade,
  pic text not null,
  updated_at timestamptz not null default now()
);
alter table wr.photos enable row level security;

create or replace function public.wr_photo_set(p_id text, p_key text, p_pic text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from wr.runners where id = p_id and not gone and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'))) then return false; end if;
  if p_pic is null then delete from wr.photos where id = p_id; return true; end if;
  if length(p_pic) > 60000 or p_pic !~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$' then return false; end if;
  insert into wr.photos (id, pic) values (p_id, p_pic) on conflict (id) do update set pic = excluded.pic, updated_at = pg_catalog.clock_timestamp();
  return true;
end $$;

-- Who has a photo and when it last changed, so a phone only fetches the ones it does not have.
create or replace function public.wr_photo_list()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(p.id, floor(extract(epoch from p.updated_at) * 1000)::bigint)), '[]') from wr.photos p join wr.runners r on r.id = p.id where not r.hidden and not r.gone;
$$;
create or replace function public.wr_photos(p_ids text[])
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(q.id, q.pic)), '[]') from
    (select p.id, p.pic from wr.photos p join wr.runners r on r.id = p.id where p.id = any (p_ids[1:40]) and not r.hidden and not r.gone limit 40) q;
$$;

-- A reset runner's photo goes too.
create or replace function public.wr_remove(p_id text, p_key text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update wr.runners set gone = true, data = null, results = '[]', updated_at = now()
    where id = p_id and key_hash = pg_catalog.sha256(pg_catalog.convert_to(p_key, 'UTF8'));
  if found then delete from wr.copies where id = p_id; delete from wr.photos where id = p_id; end if;
  return true;
end $$;
revoke all on function public.wr_photo_set(text, text, text), public.wr_photo_list(), public.wr_photos(text[]), public.wr_remove(text, text) from public;
grant execute on function public.wr_photo_set(text, text, text), public.wr_photo_list(), public.wr_photos(text[]), public.wr_remove(text, text) to anon;
