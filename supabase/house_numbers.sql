-- Applied 2026-12-27 as migration house_numbers. House numbers told by people on the world map, shown after the owner agrees.
create table public.house_numbers (
  id uuid primary key default gen_random_uuid(),
  lat double precision not null check (lat between -85 and 85),
  lng double precision not null check (lng between -180 and 180),
  num text not null check (length(num) between 1 and 16),
  street text not null default '' check (length(street) <= 60),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'replaced')),
  by_member boolean not null default false,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
comment on table public.house_numbers is 'Numbers of houses told by people on the world map. A number, a street and a point only: never who sent it. Read and written through the house_* functions.';
create index house_numbers_place on public.house_numbers (status, lat, lng);
create index house_numbers_num on public.house_numbers (num) where status = 'approved';
alter table public.house_numbers enable row level security;
revoke all on public.house_numbers from anon, authenticated;

create function private.house_boss() returns boolean language sql stable security definer set search_path to '' as
$$ select coalesce(private.is_owner(), false) or coalesce(public.rasl_is_admin(), false) $$;

create function private.house_num(p text) returns text language sql immutable set search_path to '' as
$$ select upper(regexp_replace(translate(coalesce(p, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'), '\s', '', 'g')) $$;

create function private.house_ok(n text) returns boolean language sql immutable set search_path to '' as
$$ select length(n) <= 16 and n ~ '^[0-9]{1,5}([/-][0-9]{1,5}){0,3}([A-Z]|[ء-يٱ-ۓە]){0,2}$' $$;

create function public.house_add(p_lat double precision, p_lng double precision, p_num text, p_street text) returns text
language plpgsql security definer set search_path to '' as $$
declare n text := private.house_num(p_num); s text := left(regexp_replace(btrim(coalesce(p_street, '')), '\s+', ' ', 'g'), 60); boss boolean := private.house_boss(); mem boolean := (select auth.uid()) is not null; la double precision := round(p_lat::numeric, 6); lo double precision := round(p_lng::numeric, 6); k double precision; cap integer := 60;
begin
  if la is null or lo is null or la not between -85 and 85 or lo not between -180 and 180 then raise exception 'place'; end if;
  if not private.house_ok(n) then raise exception 'number'; end if;
  if translate(s, '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789') ~ '[0-9][0-9 -]{6,}[0-9]' or s ~* '(https?:|www\.|@|<|>)' then raise exception 'street'; end if;
  perform pg_advisory_xact_lock(4821391);
  k := 0.00006 / greatest(cos(radians(la)), 0.05);
  if exists (select 1 from public.house_numbers h where h.status in ('pending', 'approved') and h.num = n and h.lat between la - 0.00006 and la + 0.00006 and h.lng between lo - k and lo + k) then return 'already'; end if;
  if boss then
    update public.house_numbers h set status = 'replaced', decided_at = now() where h.status = 'approved' and h.lat between la - 0.00003 and la + 0.00003 and h.lng between lo - k / 2 and lo + k / 2;
    insert into public.house_numbers(lat, lng, num, street, status, by_member, decided_at) values (la, lo, n, s, 'approved', true, now());
    return 'approved';
  end if;
  if mem then cap := 300; end if;
  if (select count(*) from public.house_numbers h where h.status = 'pending') >= 3000 or (select count(*) from public.house_numbers h where h.created_at > now() - interval '1 hour' and h.by_member = mem) >= cap then raise exception 'too_many'; end if;
  insert into public.house_numbers(lat, lng, num, street, by_member) values (la, lo, n, s, mem);
  return 'pending';
end $$;

create function public.house_box(p_s double precision, p_w double precision, p_n double precision, p_e double precision) returns jsonb
language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(x.num, x.street, x.lat, x.lng)), '[]') from (select h.num, h.street, h.lat, h.lng from public.house_numbers h
   where h.status = 'approved' and h.lat between p_s and least(p_n, p_s + 0.06) and h.lng between p_w and least(p_e, p_w + 0.06) limit 4000) x $$;

create function public.house_find(p_num text, p_lat double precision, p_lng double precision) returns jsonb
language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(x.num, x.street, x.lat, x.lng)), '[]') from (select h.num, h.street, h.lat, h.lng from public.house_numbers h
   where h.status = 'approved' and h.num = private.house_num(p_num) and h.lat between p_lat - 0.2 and p_lat + 0.2 and h.lng between p_lng - 0.25 and p_lng + 0.25
   order by (h.lat - p_lat) ^ 2 + (h.lng - p_lng) ^ 2 limit 60) x $$;

create function public.house_desk() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not private.house_boss() then raise exception 'owner_only'; end if;
  return jsonb_build_object('wait', (select count(*) from public.house_numbers where status = 'pending'), 'done', (select count(*) from public.house_numbers where status = 'approved'),
    'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from (select h.id, h.num, h.street, h.lat, h.lng, h.created_at,
      (select o.num from public.house_numbers o where o.status = 'approved' and o.lat between h.lat - 0.00006 and h.lat + 0.00006 and o.lng between h.lng - 0.00008 and h.lng + 0.00008 limit 1) was
      from public.house_numbers h where h.status = 'pending' order by h.created_at limit 100) x));
end $$;

create function public.house_decide(p_id uuid, p_ok boolean, p_num text) returns void language plpgsql security definer set search_path to '' as $$
declare h public.house_numbers; n text;
begin
  if not private.house_boss() then raise exception 'owner_only'; end if;
  select * into h from public.house_numbers where id = p_id and status = 'pending' for update; if h.id is null then raise exception 'not_pending'; end if;
  if not coalesce(p_ok, false) then update public.house_numbers set status = 'rejected', decided_at = now() where id = h.id; return; end if;
  n := private.house_num(coalesce(nullif(btrim(p_num), ''), h.num)); if not private.house_ok(n) then raise exception 'number'; end if;
  update public.house_numbers o set status = 'replaced', decided_at = now() where o.status = 'approved' and o.lat between h.lat - 0.00003 and h.lat + 0.00003 and o.lng between h.lng - 0.00004 and h.lng + 0.00004;
  update public.house_numbers set status = 'approved', num = n, decided_at = now() where id = h.id;
end $$;

create function public.house_remove(p_num text, p_lat double precision, p_lng double precision) returns integer language plpgsql security definer set search_path to '' as $$
declare c integer;
begin
  if not private.house_boss() then raise exception 'owner_only'; end if;
  update public.house_numbers h set status = 'rejected', decided_at = now() where h.status = 'approved' and h.num = private.house_num(p_num) and h.lat between p_lat - 0.00003 and p_lat + 0.00003 and h.lng between p_lng - 0.00004 and p_lng + 0.00004;
  get diagnostics c = row_count; return c;
end $$;

revoke all on function private.house_boss(), private.house_num(text), private.house_ok(text) from public;
revoke all on function public.house_add(double precision, double precision, text, text), public.house_box(double precision, double precision, double precision, double precision), public.house_find(text, double precision, double precision), public.house_desk(), public.house_decide(uuid, boolean, text), public.house_remove(text, double precision, double precision) from public, anon, authenticated;
grant execute on function public.house_add(double precision, double precision, text, text), public.house_box(double precision, double precision, double precision, double precision), public.house_find(text, double precision, double precision) to anon, authenticated;
grant execute on function public.house_desk(), public.house_decide(uuid, boolean, text), public.house_remove(text, double precision, double precision) to authenticated;
