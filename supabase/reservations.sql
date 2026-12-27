-- Reservations: only with money that the owner has really received (receipt code), for a fixed amount and time per project,
-- never refunded; when the time ends the unit is free again. One board for our sales and the project owner's own sales.

create table if not exists public.reserve_rules (
  pid text primary key check (pid ~ '^[A-Za-z0-9-]{1,60}$'),
  amount numeric not null default 1000 check (amount > 0 and amount <= 1000000),
  hours integer not null default 24 check (hours between 1 and 720),
  updated_at timestamptz not null default now());
alter table public.reserve_rules enable row level security;
revoke all on public.reserve_rules from anon, authenticated;
grant select on public.reserve_rules to anon, authenticated;
create policy reserve_rules_read on public.reserve_rules for select using (true);

create table if not exists public.project_links (
  pid text primary key, token text not null unique, created_at timestamptz not null default now());
alter table public.project_links enable row level security;
revoke all on public.project_links from anon, authenticated;

alter table public.sales add column if not exists pid text, add column if not exists tower text, add column if not exists unit_key text,
  add column if not exists terms_ok boolean not null default false, add column if not exists hold_hours integer,
  add column if not exists hold_until timestamptz, add column if not exists paid_at timestamptz, add column if not exists pay_code text;
alter table public.sales drop constraint sales_status_check;
alter table public.sales add constraint sales_status_check check (status in ('pending','approved','rejected','cancelled','expired'));
create unique index if not exists sales_pay_code_once on public.sales (lower(pay_code)) where pay_code is not null;
create index if not exists sales_unit_board on public.sales (pid, tower, unit_key) where status = 'approved';

-- the project (Rasl id) behind a listing of the member app
create or replace function private.listing_pid(p_listing uuid) returns text language sql stable security definer set search_path to '' as $$
  select coalesce((select d.id from public.rasl_docs d join public.listings l on l.id = p_listing where d.col = 'projects' and d.data->>'name' = l.title limit 1),
    (select case when l.title like '%Manhattan%' then 'manhattan' when l.title like '%Beverly Hills%' then 'mxbeverly01' else 'l-' || l.id end from public.listings l where l.id = p_listing)) $$;

create or replace function private.reserve_rule(p_pid text, out amount numeric, out hours integer) language sql stable security definer set search_path to '' as $$
  select coalesce((select r.amount from public.reserve_rules r where r.pid = p_pid), 1000), coalesce((select r.hours from public.reserve_rules r where r.pid = p_pid), 24) $$;

create or replace function public.reserve_rule(p_pid text default null, p_listing uuid default null) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('pid', x.pid, 'amount', r.amount, 'hours', r.hours)
  from (select coalesce(nullif(p_pid, ''), private.listing_pid(p_listing)) pid) x, lateral private.reserve_rule(x.pid) r $$;

-- unit code as people write it -> its place on the board: {tower, key}
create or replace function private.unit_place(p_pid text, p_code text) returns text[] language plpgsql stable security definer set search_path to '' as $$
declare c text := upper(btrim(coalesce(p_code, ''))); m text[]; v text;
begin
  if p_pid is null or c = '' then return null; end if;
  select x->>'c' into v from public.rasl_docs d, lateral jsonb_array_elements(case when jsonb_typeof(d.data->'villas'->'list') = 'array' then d.data->'villas'->'list' else '[]' end) x
   where d.col = 'projects' and d.id = p_pid and upper(x->>'c') = c limit 1;
  if v is not null then return array['V', v]; end if;
  m := regexp_match(c, '^([A-Z0-9]{1,12})-(\d{1,2})-(\d{1,2})$');
  if m is null then return null; end if;
  return array[m[1], m[2]::int || '-' || m[3]::int];
end $$;

create or replace function private.board_id(p_pid text, p_tower text) returns text language sql immutable set search_path to '' as $$
  select case when p_pid = 'manhattan' then p_tower else p_pid || '_' || p_tower end $$;
create or replace function private.board_state(p_pid text, p_tower text, p_key text) returns text language sql stable security definer set search_path to '' as $$
  select data->'m'->>p_key from public.rasl_docs where col = 'units' and id = private.board_id(p_pid, p_tower) $$;

create or replace function private.board_set(p_pid text, p_tower text, p_key text, p_state text) returns void language plpgsql security definer set search_path to '' as $$
declare d text := private.board_id(p_pid, p_tower); m jsonb;
begin
  insert into public.rasl_docs (col, id, data) values ('units', d, '{"m":{}}') on conflict (col, id) do nothing;
  select coalesce(data->'m', '{}') into m from public.rasl_docs where col = 'units' and id = d for update;
  m := case when p_state = 'av' then m - p_key else m || jsonb_build_object(p_key, p_state) end;
  update public.rasl_docs set data = jsonb_build_object('m', m, 'ts', (extract(epoch from clock_timestamp()) * 1000)::bigint), updated_at = now() where col = 'units' and id = d;
end $$;

-- one unit of the member app: our confirmed deals first, then the shared board
create or replace function private.unit_state(p_unit uuid) returns text language sql stable security definer set search_path to '' as $$
  select coalesce(
    (select case when s.deal = 'sale' then 'sold' else 'reserved' end from public.sales s where s.unit_id = p_unit and s.status = 'approved' order by (s.deal = 'sale') desc limit 1),
    (select case private.board_state(x.pid, x.p[1], x.p[2]) when 'sold' then 'sold' when 'res' then 'reserved' end
       from (select private.listing_pid(u.listing_id) pid, private.unit_place(private.listing_pid(u.listing_id), u.code) p from public.units u where u.id = p_unit) x)) $$;

create or replace function private.sales_hold_guard() returns trigger language plpgsql security definer set search_path to '' as $$
declare p text[]; r record; b text; v_new boolean;
begin
  if tg_op = 'INSERT' then
    new.paid_at := null; new.pay_code := null; new.hold_until := null; new.hold_hours := null; new.tower := null; new.unit_key := null;
    if new.pid is null or new.pid !~ '^[A-Za-z0-9-]{1,60}$' then new.pid := case when new.listing_id is null then null else private.listing_pid(new.listing_id) end; end if;
    p := private.unit_place(new.pid, coalesce((select u.code from public.units u where u.id = new.unit_id), new.unit));
    new.tower := p[1]; new.unit_key := p[2];
    if new.deal = 'reserve' then
      if not coalesce(new.terms_ok, false) then raise exception 'terms_required'; end if;
      if new.unit_key is null and new.unit_id is null and btrim(coalesce(new.unit, '')) = '' then raise exception 'unit_required'; end if;
      select * into r from private.reserve_rule(new.pid);
      new.hold_hours := r.hours;
    end if;
  else
    new.pid := old.pid; new.tower := old.tower; new.unit_key := old.unit_key; new.hold_hours := coalesce(old.hold_hours, new.hold_hours);
    if old.deal = 'reserve' and old.status = 'approved' and new.status = 'approved' and new.deal = 'sale' and old.hold_until < now() then raise exception 'hold_expired'; end if;
  end if;
  v_new := new.status = 'approved' and (tg_op = 'INSERT' or old.status <> 'approved');
  if v_new and new.deal = 'reserve' then
    if new.paid_at is null or length(btrim(coalesce(new.pay_code, ''))) < 3 then raise exception 'receipt_required'; end if;
    if new.hold_until is null or new.hold_until < now() then new.hold_until := now() + make_interval(hours => coalesce(new.hold_hours, 24)); end if;
  end if;
  if (tg_op = 'INSERT' and new.status = 'pending') or v_new then
    if new.unit_key is not null then
      perform pg_advisory_xact_lock(hashtext(new.pid || new.tower || new.unit_key));
      b := private.board_state(new.pid, new.tower, new.unit_key);
      if b in ('res', 'sold', 'na') or exists (select 1 from public.sales s where s.pid = new.pid and s.tower = new.tower and s.unit_key = new.unit_key and s.id <> new.id and s.status = 'approved')
      then raise exception 'unit_taken' using errcode = 'P0001'; end if;
    elsif new.deal = 'reserve' and new.unit_id is null and exists (select 1 from public.sales s where s.pid is not distinct from new.pid and lower(btrim(s.unit)) = lower(btrim(new.unit)) and s.id <> new.id and s.status = 'approved')
    then raise exception 'unit_taken' using errcode = 'P0001'; end if;
  end if;
  return new;
end $$;
drop trigger if exists sales_ab_hold on public.sales;
create trigger sales_ab_hold before insert or update on public.sales for each row execute function private.sales_hold_guard();

create or replace function private.sales_unit_guard() returns trigger language plpgsql security definer set search_path to '' as $$
declare u record;
begin
  if new.unit_id is null then return new; end if;
  select * into u from public.units where id = new.unit_id for update;
  if not found then raise exception 'unit_missing'; end if;
  if tg_op = 'INSERT' then
    new.listing_id := u.listing_id;
    if new.pay_way = 'installment' and coalesce(u.price_inst, 0) > 0 then new.amount := u.price_inst;
    elsif u.price > 0 then new.amount := u.price; end if;
  end if;
  -- a request alone holds nothing: only a confirmed reservation or sale takes the unit
  if new.status in ('pending', 'approved') and exists (select 1 from public.sales s where s.unit_id = new.unit_id and s.id <> new.id and s.status = 'approved') then
    raise exception 'unit_taken' using errcode = 'P0001';
  end if;
  return new;
end $$;

create or replace function private.sales_deposit_guard() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_op = 'INSERT' and new.deal = 'reserve' then new.deposit := (private.reserve_rule(new.pid)).amount; end if;
  if tg_op = 'UPDATE' and auth.uid() is not null and not private.is_owner() then new.deposit := old.deposit; end if;
  return new;
end $$;

-- every confirmed deal shows on the shared board; a cancelled or expired one frees the unit
create or replace function private.sales_board() returns trigger language plpgsql security definer set search_path to '' as $$
declare v_was boolean := false; v_now boolean := false;
begin
  if tg_op <> 'INSERT' then v_was := old.status = 'approved' and old.unit_key is not null; end if;
  if tg_op <> 'DELETE' then v_now := new.status = 'approved' and new.unit_key is not null; end if;
  if v_now then perform private.board_set(new.pid, new.tower, new.unit_key, case when new.deal = 'sale' then 'sold' else 'res' end);
  elsif v_was then perform private.board_set(old.pid, old.tower, old.unit_key, 'av'); end if;
  return null;
end $$;
drop trigger if exists sales_z_board on public.sales;
create trigger sales_z_board after insert or update of status, deal or delete on public.sales for each row execute function private.sales_board();

-- the owner has the money in hand: receipt code + amount; the clock starts now
create or replace function public.confirm_reservation(p_id uuid, p_code text, p_paid numeric) returns timestamptz language plpgsql security definer set search_path to '' as $$
declare s public.sales; t timestamptz;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  select * into s from public.sales where id = p_id and deal = 'reserve' and status = 'pending' for update;
  if s.id is null then raise exception 'not_pending'; end if;
  if length(btrim(coalesce(p_code, ''))) not between 3 and 60 then raise exception 'receipt_required'; end if;
  if coalesce(p_paid, 0) < s.deposit then raise exception 'deposit_short'; end if;
  if p_paid > s.amount then raise exception 'deposit_too_big'; end if;
  if exists (select 1 from public.sales where lower(pay_code) = lower(btrim(p_code))) then raise exception 'code_used'; end if;
  update public.sales set status = 'approved', decided_at = now(), paid_at = now(), pay_code = btrim(p_code), deposit = p_paid where id = p_id returning hold_until into t;
  return t;
end $$;

-- the owner gives more time (also when it ran out by mistake and the unit is still free)
create or replace function public.extend_reservation(p_id uuid, p_hours integer) returns timestamptz language plpgsql security definer set search_path to '' as $$
declare t timestamptz;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  if p_hours is null or p_hours not between 1 and 720 then raise exception 'bad_request'; end if;
  update public.sales set hold_until = greatest(hold_until, now()) + make_interval(hours => p_hours), status = 'approved', cancelled_at = null, cancel_reason = null
   where id = p_id and deal = 'reserve' and status in ('approved', 'expired') and paid_at is not null returning hold_until into t;
  if t is null then raise exception 'not_found'; end if;
  return t;
end $$;

create or replace function private.expire_reservations() returns integer language plpgsql security definer set search_path to '' as $$
declare r record; n integer := 0;
begin
  for r in select id from public.sales where deal = 'reserve' and status = 'approved' and hold_until < now() loop
    begin
      update public.sales set status = 'expired', cancelled_at = now(), cancel_reason = 'hold_expired' where id = r.id; n := n + 1;
    exception when others then raise warning 'expire %: %', r.id, sqlerrm; end;
  end loop;
  return n;
end $$;
select cron.schedule('reservations-expire', '*/5 * * * *', 'select private.expire_reservations()');

create or replace function public.set_reserve_rule(p_pid text, p_amount numeric, p_hours integer) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  insert into public.reserve_rules (pid, amount, hours) values (p_pid, p_amount, p_hours) on conflict (pid) do update set amount = excluded.amount, hours = excluded.hours, updated_at = now();
end $$;

-- the link for a project's owner; a new one makes the old one stop
create or replace function public.project_link(p_pid text, p_new boolean default false) returns text language plpgsql security definer set search_path to '' as $$
declare t text;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  if not coalesce(p_new, false) then select token into t from public.project_links where pid = p_pid; end if;
  if t is null then
    t := replace(gen_random_uuid()::text, '-', '');
    insert into public.project_links (pid, token) values (p_pid, t) on conflict (pid) do update set token = excluded.token, created_at = now();
  end if;
  return t;
end $$;

-- what the project's owner sees: the board and which deals are ours; no names, phones or money of members or buyers
create or replace function public.project_board(p_token text default null, p_pid text default null) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare v text; me uuid := (select auth.uid());
begin
  if p_token is not null then select pid into v from public.project_links where token = p_token;
  elsif coalesce(private.is_owner(), false) or exists (select 1 from public.project_devs d join public.project_dev_links l on l.uid = d.uid where d.uid = me and not d.blocked and l.pid = p_pid) then v := p_pid; end if;
  if v is null then raise exception 'not_allowed'; end if;
  return (select jsonb_build_object('pid', v, 'amount', r.amount, 'hours', r.hours,
    'units', coalesce((select jsonb_object_agg(case when v = 'manhattan' then d.id else substr(d.id, length(v) + 2) end, d.data->'m') from public.rasl_docs d
       where d.col = 'units' and case when v = 'manhattan' then d.id ~ '^M[0-9]$' else starts_with(d.id, v || '_') end), '{}'),
    'ours', coalesce((select jsonb_agg(jsonb_build_object('t', s.tower, 'k', s.unit_key, 'u', case when s.unit_key is null then left(s.unit, 60) end, 's', case when s.deal = 'sale' then 'sold' else 'res' end,
       'at', coalesce(s.decided_at, s.created_at), 'until', case when s.deal = 'reserve' then s.hold_until end) order by coalesce(s.decided_at, s.created_at) desc)
       from public.sales s where s.pid = v and s.status = 'approved'), '[]'),
    'theirs', coalesce((select jsonb_agg(to_jsonb(g)) from (select l.tower t, l.keys k, l.state s, l.at from public.dev_log l where l.pid = v order by l.at desc limit 30) g), '[]'))
   from private.reserve_rule(v) r);
end $$;

-- the project owner cannot change a unit that our confirmed reservation or sale holds
create or replace function private.dev_ours_guard() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if exists (select 1 from public.sales s where s.pid = new.pid and s.tower = new.tower and s.unit_key = any(new.keys) and s.status = 'approved') then raise exception 'ours'; end if;
  return new;
end $$;
drop trigger if exists dev_ours on public.dev_log;
create trigger dev_ours before insert on public.dev_log for each row execute function private.dev_ours_guard();
drop trigger if exists dev_ours on public.dev_requests;
create trigger dev_ours before insert on public.dev_requests for each row when (new.kind = 'open') execute function private.dev_ours_guard();

create or replace function public.unit_states(p_listing uuid) returns table(unit_id uuid, state text, mine boolean) language sql stable security definer set search_path to '' as $$
  select u.id, x.s, exists (select 1 from public.sales s where s.unit_id = u.id and s.status = 'approved' and s.member_id = (select auth.uid()))
  from public.units u, lateral (select private.unit_state(u.id) s) x where u.listing_id = p_listing and x.s is not null $$;
create or replace function public.project_counts(p_listing uuid) returns json language sql stable security definer set search_path to '' as $$
  select json_build_object('total', count(*), 'sold', count(*) filter (where st = 'sold'), 'reserved', count(*) filter (where st = 'reserved'), 'left', count(*) filter (where st is null))
  from (select private.unit_state(u.id) st from public.units u where u.listing_id = p_listing) u $$;
create or replace function public.listing_sold() returns table(listing_id uuid, sold integer, pending integer) language sql stable security definer set search_path to '' as $$
  select s.listing_id, count(*) filter (where s.deal = 'sale')::int, count(*) filter (where s.deal = 'reserve')::int
  from public.sales s where s.listing_id is not null and s.status = 'approved' group by s.listing_id $$;
create or replace function public.project_showcase(p_listing uuid) returns json language sql stable security definer set search_path to '' as $$
  select case when l.id is null then null else json_build_object(
    'id', l.id, 'title', l.title, 'place', l.place, 'details', l.details, 'images', l.images, 'logo_url', l.logo_url, 'model_url', l.model_url,
    'tour_url', l.tour_url, 'lat', l.lat, 'lng', l.lng, 'ptype', l.ptype, 'kind', l.kind, 'offplan', l.offplan,
    'units', coalesce((select json_agg(json_build_object('id',u.id,'building',u.building,'floor',u.floor,'code',u.code,'rooms',u.rooms,'area',u.area,
        'kind',u.kind,'view',u.view,'plan_url',u.plan_url,'tour_url',u.tour_url,'position',u.position, 'state', coalesce(private.unit_state(u.id), 'free'))
      order by u.building, u.floor, u.position, u.code) from public.units u where u.listing_id = l.id), '[]'::json),
    'catalog', coalesce((select json_agg(json_build_object('url',c.url,'kind',c.kind) order by c.position, c.created_at) from public.project_catalog c where c.listing_id = l.id), '[]'::json)) end
  from (select * from public.listings where id = p_listing and active) l $$;

revoke all on function public.confirm_reservation(uuid, text, numeric), public.extend_reservation(uuid, integer), public.set_reserve_rule(text, numeric, integer), public.project_link(text, boolean) from public, anon;
grant execute on function public.confirm_reservation(uuid, text, numeric), public.extend_reservation(uuid, integer), public.set_reserve_rule(text, numeric, integer), public.project_link(text, boolean) to authenticated;
grant execute on function public.reserve_rule(text, uuid), public.project_board(text, text) to anon, authenticated;
revoke all on function private.board_set(text, text, text, text), private.expire_reservations() from public;

-- a project owner marks units on the same board (Manhattan boards have no project prefix)
create or replace function private.set_unit_states(p_pid text, p_tower text, p_keys text[], p_state text) returns void language plpgsql security definer set search_path to '' as $$
declare k text;
begin
  foreach k in array p_keys loop perform private.board_set(p_pid, p_tower, k, p_state); end loop;
end $$;

-- Money of a buyer who did not come: Rasl holds it; the split with the project's owner is an agreement per project.
-- rasl_pct = Rasl's percent; null = not agreed yet. Only the app owner can read it.
alter table public.reserve_rules add column if not exists rasl_pct numeric check (rasl_pct between 0 and 100);
alter table public.sales add column if not exists forfeit_pct numeric;
create or replace function private.forfeit_share() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.status = 'expired' and old.status <> 'expired' then new.forfeit_pct := (select rasl_pct from public.reserve_rules where pid = new.pid);
  elsif new.status <> 'expired' then new.forfeit_pct := null; end if;
  return new;
end $$;
drop trigger if exists sales_d_forfeit on public.sales;
create trigger sales_d_forfeit before update on public.sales for each row execute function private.forfeit_share();
create or replace function public.set_reserve_rule(p_pid text, p_amount numeric, p_hours integer, p_rasl numeric) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  insert into public.reserve_rules (pid, amount, hours, rasl_pct) values (p_pid, p_amount, p_hours, p_rasl)
    on conflict (pid) do update set amount = excluded.amount, hours = excluded.hours, rasl_pct = excluded.rasl_pct, updated_at = now();
  if p_rasl is not null then update public.sales set forfeit_pct = p_rasl where pid = p_pid and status = 'expired' and forfeit_pct is null; end if;
end $$;
revoke all on function public.set_reserve_rule(text, numeric, integer, numeric) from public, anon;
grant execute on function public.set_reserve_rule(text, numeric, integer, numeric) to authenticated;
revoke select on public.reserve_rules from anon, authenticated;
grant select (pid, amount, hours, updated_at) on public.reserve_rules to anon, authenticated;
create or replace function public.reserve_rules_owner() returns setof public.reserve_rules language plpgsql stable security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return query select * from public.reserve_rules;
end $$;
revoke all on function public.reserve_rules_owner() from public, anon;
grant execute on function public.reserve_rules_owner() to authenticated;

-- the agreement for every project unless the owner writes another: half Rasl, half the project's owner
alter table public.reserve_rules alter column rasl_pct set default 50;
update public.reserve_rules set rasl_pct = 50 where rasl_pct is null;
alter table public.reserve_rules alter column rasl_pct set not null;
create or replace function private.forfeit_share() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.status = 'expired' and old.status <> 'expired' then new.forfeit_pct := coalesce((select rasl_pct from public.reserve_rules where pid = new.pid), 50);
  elsif new.status <> 'expired' then new.forfeit_pct := null; end if;
  return new;
end $$;
