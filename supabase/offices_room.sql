-- The room of the real-estate offices: their own properties, clients and requests, team, the board between offices, paid publishing and
-- the office's share of a sale. The tables are closed: everything is read and written through the functions below.
alter table public.settings add column if not exists office_rules jsonb not null default
 '{"single":10,"video":5,"plans":{"small":{"n":10,"m":50,"y":500},"medium":{"n":20,"m":80,"y":800},"large":{"n":50,"m":150,"y":1500}},"tiers":[[0,50],[5,55],[15,60]]}';
alter table public.listings add column if not exists office_id uuid references public.offices(id) on delete set null, add column if not exists office_pct numeric;
alter table public.sales add column if not exists office_id uuid references public.offices(id) on delete set null,
  add column if not exists office_pct numeric check (office_pct between 0 and 100);

create table if not exists public.office_staff (
  member_id uuid not null references public.profiles(id) on delete cascade, office_id uuid not null references public.offices(id) on delete cascade,
  accepted boolean not null default false, created_at timestamptz not null default now(), primary key (office_id, member_id));
create unique index if not exists office_staff_one on public.office_staff(member_id) where accepted;
create table if not exists public.office_items (
  id uuid primary key default gen_random_uuid(), office_id uuid not null references public.offices(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  deal text not null default 'sale' check (deal in ('sale', 'rent')),
  ptype text not null check (ptype in ('land', 'villa', 'apartment', 'commercial')),
  title text not null check (length(btrim(title)) between 2 and 100), city text not null default '' check (length(city) <= 40), place text not null default '' check (length(place) <= 120),
  price numeric not null check (price > 0), cur text not null default 'USD' check (cur in ('USD', 'IQD')),
  m2 numeric check (m2 > 0), rooms integer check (rooms between 0 and 99), details text not null default '' check (length(details) <= 2000),
  images text[] not null default '{}' check (coalesce(array_length(images, 1), 0) <= 20), video text not null default '' check (video = '' or video ~* '^https://([a-z0-9-]+\.)*(youtube\.com|youtu\.be|tiktok\.com)/'),
  commission_pct numeric not null default 2 check (commission_pct between 0.5 and 10),
  owner_name text not null default '' check (length(owner_name) <= 80), owner_phone text not null default '' check (length(owner_phone) <= 40), private_note text not null default '' check (length(private_note) <= 1000),
  state text not null default 'available' check (state in ('available', 'reserved', 'sold')), shared boolean not null default true,
  pub text not null default 'none' check (pub in ('none', 'pending', 'ok', 'rejected')), pub_note text not null default '', pub_at timestamptz,
  listing_id uuid references public.listings(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists office_items_office on public.office_items(office_id);
create index if not exists office_items_listing on public.office_items(listing_id);
create table if not exists public.office_needs (
  id uuid primary key default gen_random_uuid(), office_id uuid not null references public.offices(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  client_name text not null default '' check (length(client_name) <= 80), client_phone text not null default '' check (length(client_phone) <= 40), private_note text not null default '' check (length(private_note) <= 1000),
  stage text not null default 'new' check (stage in ('new', 'contacted', 'visit', 'negotiation', 'won', 'lost')), next_follow date,
  deal text not null default 'sale' check (deal in ('sale', 'rent')), ptype text not null check (ptype in ('land', 'villa', 'apartment', 'commercial')),
  city text not null default '' check (length(city) <= 40), max_price numeric check (max_price > 0), cur text not null default 'USD' check (cur in ('USD', 'IQD')),
  min_m2 numeric check (min_m2 > 0), rooms integer check (rooms between 0 and 99), note text not null default '' check (length(note) <= 300),
  shared boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists office_needs_office on public.office_needs(office_id);
create table if not exists public.office_ads (
  id uuid primary key default gen_random_uuid(), office_id uuid not null references public.offices(id) on delete cascade,
  plan text not null check (plan in ('single', 'small', 'medium', 'large')), period text not null check (period in ('month', 'year')),
  item_id uuid references public.office_items(id) on delete set null, video boolean not null default false, slots integer not null, amount numeric not null check (amount >= 0),
  pay_method text not null check (pay_method in ('cash', 'bank', 'wallet', 'card')), pay_ref text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')), note text not null default '',
  created_at timestamptz not null default now(), decided_at timestamptz, starts_at timestamptz, ends_at timestamptz, check (plan <> 'single' or period = 'month'));
create index if not exists office_ads_office on public.office_ads(office_id);
create unique index if not exists office_ads_pending on public.office_ads(office_id, coalesce(item_id, '00000000-0000-0000-0000-000000000000')) where status = 'pending';
create unique index if not exists office_ads_ref on public.office_ads(lower(btrim(pay_ref))) where status = 'approved' and btrim(pay_ref) <> '';
do $x$ declare t text; begin
  foreach t in array array['office_staff', 'office_items', 'office_needs', 'office_ads'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('drop trigger if exists aa_frozen on public.%I', t);
    execute format('create trigger aa_frozen before insert or update or delete on public.%I for each row execute function private.frozen_guard()', t);
  end loop; end $x$;

-- the approved office of the person who asks (its owner, or an accepted member of its staff)
create or replace function private.office_of(p uuid) returns uuid language sql stable security definer set search_path to '' as $f$
  select id from (select o.id, 0 k from public.offices o where o.owner_id = p and o.status = 'approved'
    union all select o.id, 1 from public.office_staff s join public.offices o on o.id = s.office_id where s.member_id = p and s.accepted and o.status = 'approved') x order by k limit 1 $f$;
create or replace function private.office_need() returns uuid language plpgsql stable security definer set search_path to '' as $f$
declare o uuid := private.office_of((select auth.uid())); begin if o is null then raise exception 'office_only'; end if; return o; end $f$;
create or replace function private.office_tier(p uuid) returns numeric language sql stable security definer set search_path to '' as $f$
  select coalesce((select (t->>1)::numeric from public.settings s, jsonb_array_elements(s.office_rules->'tiers') t
    where s.id = 1 and (t->>0)::int <= (select count(*) from public.sales x where x.office_id = p and x.status = 'approved' and x.deal = 'sale' and coalesce(x.decided_at, x.created_at) > now() - interval '12 months')
    order by (t->>0)::int desc limit 1), 50) $f$;
-- which of the office's approved properties are paid for right now: paid one by one, or inside the places of its package (oldest first)
create or replace function private.office_live(p uuid) returns table(item_id uuid, how text, until timestamptz)
 language sql stable security definer set search_path to '' as $f$
  with a as (select * from public.office_ads where office_id = p and status = 'approved' and starts_at <= now() and ends_at > now()),
  i as (select * from public.office_items where office_id = p and pub = 'ok' and state <> 'sold'),
  one as (select i.id, max(a.ends_at) e from i join a on a.plan = 'single' and a.item_id = i.id group by 1),
  pk as (select coalesce(max(slots), 0) n, max(ends_at) e from a where plan <> 'single'),
  r as (select i.id, row_number() over (order by i.pub_at, i.id) k from i where i.id not in (select id from one))
  select id, 'single', e from one union all select r.id, 'package', pk.e from r, pk where r.k <= pk.n $f$;
create or replace function private.office_sync(p uuid) returns void language plpgsql security definer set search_path to '' as $f$
begin
  update public.listings l set active = x.live, office_pct = x.pct from (select i.listing_id, (i.id in (select item_id from private.office_live(p)) and o.status = 'approved') live, private.office_tier(p) pct
    from public.office_items i join public.offices o on o.id = i.office_id where i.office_id = p and i.listing_id is not null) x
  where l.id = x.listing_id and (l.active is distinct from x.live or l.office_pct is distinct from x.pct);
end $f$;
create or replace function private.office_sync_all() returns void language plpgsql security definer set search_path to '' as $f$
declare o uuid; begin for o in select distinct office_id from public.office_items where listing_id is not null loop perform private.office_sync(o); end loop; end $f$;
create or replace function private.office_status_sync() returns trigger language plpgsql security definer set search_path to '' as $f$
begin perform private.office_sync(new.id); return null; end $f$;
drop trigger if exists zz_office_sync on public.offices;
create trigger zz_office_sync after update of status on public.offices for each row when (old.status is distinct from new.status) execute function private.office_status_sync();
select cron.schedule('office-ads-expire', '7 * * * *', 'select private.office_sync_all()');

create or replace function private.office_put_listing(p uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare i public.office_items; v text; pr text; vid text; lid uuid;
begin
  select * into i from public.office_items where id = p;
  pr := case when i.cur = 'USD' then '$' || to_char(i.price, 'FM999,999,999,990') else to_char(i.price, 'FM999,999,999,999,990') || ' IQD' end || case when i.deal = 'rent' then ' / مانگ' else '' end;
  v := concat_ws(E'\n', nullif(concat_ws(' · ', case when i.m2 is not null then trim(to_char(i.m2, 'FM999999990.##'), '.') || ' م²' end, case when i.rooms > 0 then i.rooms || ' ژوور' end), ''), nullif(i.details, ''));
  vid := case when i.video <> '' and (exists (select 1 from private.office_live(i.office_id) l where l.item_id = i.id and l.how = 'package')
     or exists (select 1 from public.office_ads a where a.item_id = i.id and a.status = 'approved' and a.video and a.ends_at > now())) then i.video else '' end;
  if i.listing_id is null then
    insert into public.listings(title, place, price, details, kind, ptype, cond, images, tour_url, active, featured, created_by, office_id, commission_pct)
    values (i.title, concat_ws(' · ', nullif(i.city, ''), nullif(i.place, '')), pr, v, i.deal, i.ptype, 'used', i.images, vid, false, false, null, i.office_id, i.commission_pct) returning id into lid;
    update public.office_items set listing_id = lid where id = p;
  else
    update public.listings set title = i.title, place = concat_ws(' · ', nullif(i.city, ''), nullif(i.place, '')), price = pr, details = v, kind = i.deal, ptype = i.ptype, images = i.images, tour_url = vid, commission_pct = i.commission_pct where id = i.listing_id;
  end if;
end $f$;

create or replace function public.office_room() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
declare uid uuid := (select auth.uid()); o public.offices; oid uuid; r jsonb;
begin
  if uid is null then raise exception 'not_allowed'; end if;
  oid := private.office_of(uid);
  r := jsonb_build_object('owner', private.is_owner(), 'office', null,
    'state', (select status from public.offices where owner_id = uid),
    'invites', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name)) from public.office_staff s join public.offices f on f.id = s.office_id where s.member_id = uid and not s.accepted and f.status = 'approved'), '[]'));
  if oid is null then return r; end if;
  select * into o from public.offices where id = oid;
  return r || jsonb_build_object(
    'office', jsonb_build_object('id', o.id, 'name', o.name, 'logo', o.logo_url, 'city', o.city, 'phone', o.phone, 'mine', o.owner_id = uid, 'code', (select code from public.profiles where id = o.owner_id)),
    'staff', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', trim(p.full_name || ' ' || coalesce(p.last_name, '')), 'code', p.code, 'ok', x.ok, 'boss', x.boss) order by x.boss desc, p.full_name)
      from (select o.owner_id id, true ok, true boss union all select member_id, accepted, false from public.office_staff where office_id = oid) x join public.profiles p on p.id = x.id), '[]'),
    'items', coalesce((select jsonb_agg(to_jsonb(i) - 'office_id' || jsonb_build_object('by', (select full_name from public.profiles where id = i.created_by), 'live', l.how, 'until', l.until) order by i.created_at desc) from public.office_items i left join private.office_live(oid) l on l.item_id = i.id where i.office_id = oid), '[]'),
    'needs', coalesce((select jsonb_agg(to_jsonb(n) - 'office_id' || jsonb_build_object('by', (select full_name from public.profiles where id = n.created_by)) order by n.created_at desc) from public.office_needs n where n.office_id = oid), '[]'),
    'oitems', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', i.id, 'deal', i.deal, 'ptype', i.ptype, 'title', i.title, 'city', i.city, 'place', i.place, 'price', i.price, 'cur', i.cur, 'm2', i.m2, 'rooms', i.rooms, 'details', i.details, 'images', i.images, 'state', i.state, 'created_at', i.created_at, 'office', f.name, 'phone', f.phone) j
      from public.office_items i join public.offices f on f.id = i.office_id where i.office_id <> oid and i.shared and i.state <> 'sold' and f.status = 'approved' order by i.created_at desc limit 500) x), '[]'),
    'oneeds', coalesce((select jsonb_agg(x.j) from (select jsonb_build_object('id', n.id, 'deal', n.deal, 'ptype', n.ptype, 'city', n.city, 'max_price', n.max_price, 'cur', n.cur, 'min_m2', n.min_m2, 'rooms', n.rooms, 'note', n.note, 'created_at', n.created_at, 'office', f.name, 'phone', f.phone) j
      from public.office_needs n join public.offices f on f.id = n.office_id where n.office_id <> oid and n.shared and n.stage not in ('won', 'lost') and f.status = 'approved' order by n.created_at desc limit 500) x), '[]'),
    'ads', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'plan', a.plan, 'period', a.period, 'item', a.item_id, 'amount', a.amount, 'status', a.status, 'ends', a.ends_at, 'slots', a.slots) order by a.created_at desc) from public.office_ads a where a.office_id = oid and (a.status = 'pending' or a.ends_at > now() - interval '30 days' or (a.status = 'rejected' and a.decided_at > now() - interval '14 days'))), '[]'),
    'tier', private.office_tier(oid), 'sold', (select count(*) from public.sales x where x.office_id = oid and x.status = 'approved' and x.deal = 'sale' and coalesce(x.decided_at, x.created_at) > now() - interval '12 months'),
    'rules', (select office_rules from public.settings where id = 1), 'pay', (select pay_methods from public.settings where id = 1));
end $f$;

create or replace function public.office_save_item(p jsonb) returns uuid language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); i public.office_items; n public.office_items; k uuid := nullif(p->>'id', '')::uuid;
begin
  if k is null then
    if (select count(*) from public.office_items where office_id = oid) >= 1000 then raise exception 'too_many'; end if;
    i.id := gen_random_uuid(); i.office_id := oid; i.created_by := (select auth.uid()); i.pub := 'none'; i.pub_note := ''; i.created_at := now(); i.state := 'available';
  else
    select * into i from public.office_items where id = k and office_id = oid for update; if i.id is null then raise exception 'not_found'; end if;
  end if;
  n := i;
  n.deal := coalesce(p->>'deal', 'sale'); n.ptype := p->>'ptype'; n.title := btrim(coalesce(p->>'title', '')); n.city := btrim(coalesce(p->>'city', '')); n.place := btrim(coalesce(p->>'place', ''));
  n.price := nullif(p->>'price', '')::numeric; n.cur := coalesce(p->>'cur', 'USD'); n.m2 := nullif(p->>'m2', '')::numeric; n.rooms := nullif(p->>'rooms', '')::int; n.details := btrim(coalesce(p->>'details', ''));
  n.images := array(select x from jsonb_array_elements_text(coalesce(p->'images', '[]')) x where x ~ '^https://wmdegnafpgzhnpplnxqo\.supabase\.co/storage/v1/object/public/'); n.video := btrim(coalesce(p->>'video', ''));
  n.commission_pct := coalesce(nullif(p->>'commission_pct', '')::numeric, 2); n.owner_name := btrim(coalesce(p->>'owner_name', '')); n.owner_phone := btrim(coalesce(p->>'owner_phone', '')); n.private_note := btrim(coalesce(p->>'private_note', ''));
  n.shared := coalesce((p->>'shared')::boolean, true); n.updated_at := now();
  -- what the public sees was checked by Rasl: a change of it has to be checked again (the price, the commission and the private part do not)
  if k is not null and n.pub in ('ok', 'rejected') and row(n.deal, n.ptype, n.title, n.city, n.place, n.m2, n.rooms, n.details, n.images, n.video) is distinct from row(i.deal, i.ptype, i.title, i.city, i.place, i.m2, i.rooms, i.details, i.images, i.video)
  then n.pub := case when n.pub = 'ok' then 'pending' else 'none' end; n.pub_note := ''; end if;
  if k is null then insert into public.office_items select n.*;
  else
    update public.office_items set (deal, ptype, title, city, place, price, cur, m2, rooms, details, images, video, commission_pct, owner_name, owner_phone, private_note, shared, updated_at, pub, pub_note)
      = (n.deal, n.ptype, n.title, n.city, n.place, n.price, n.cur, n.m2, n.rooms, n.details, n.images, n.video, n.commission_pct, n.owner_name, n.owner_phone, n.private_note, n.shared, n.updated_at, n.pub, n.pub_note) where id = k;
    if n.pub = 'ok' and n.listing_id is not null then perform private.office_put_listing(k); end if;
    perform private.office_sync(oid);
  end if;
  return n.id;
end $f$;
create or replace function public.office_item_state(p_id uuid, p_state text) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need();
begin
  if exists (select 1 from public.office_items i join public.sales s on s.listing_id = i.listing_id where i.id = p_id and s.status = 'approved') then raise exception 'item_has_sale'; end if;
  update public.office_items set state = p_state, updated_at = now() where id = p_id and office_id = oid; if not found then raise exception 'not_found'; end if;
  perform private.office_sync(oid);
end $f$;
create or replace function public.office_del_item(p_id uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); l uuid;
begin
  select listing_id into l from public.office_items where id = p_id and office_id = oid; if not found then raise exception 'not_found'; end if;
  if exists (select 1 from public.sales where listing_id = l and status in ('pending', 'approved')) then raise exception 'item_has_sale'; end if;
  update public.listings set active = false where id = l; delete from public.office_items where id = p_id; perform private.office_sync(oid);
end $f$;
create or replace function public.office_ask_pub(p_id uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); i public.office_items;
begin
  select * into i from public.office_items where id = p_id and office_id = oid for update; if i.id is null then raise exception 'not_found'; end if;
  if i.pub in ('ok', 'pending') then return; end if;
  if i.state = 'sold' then raise exception 'item_has_sale'; end if;
  if coalesce(array_length(i.images, 1), 0) = 0 then raise exception 'need_image'; end if;
  update public.office_items set pub = 'pending', pub_note = '' where id = p_id;
end $f$;
create or replace function public.office_save_need(p jsonb) returns uuid language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); k uuid := nullif(p->>'id', '')::uuid; n public.office_needs;
begin
  if k is null then
    if (select count(*) from public.office_needs where office_id = oid) >= 2000 then raise exception 'too_many'; end if;
    n.id := gen_random_uuid(); n.office_id := oid; n.created_by := (select auth.uid()); n.created_at := now();
  else select * into n from public.office_needs where id = k and office_id = oid for update; if n.id is null then raise exception 'not_found'; end if; end if;
  n.client_name := btrim(coalesce(p->>'client_name', '')); n.client_phone := btrim(coalesce(p->>'client_phone', '')); n.private_note := btrim(coalesce(p->>'private_note', '')); n.stage := coalesce(p->>'stage', 'new'); n.next_follow := nullif(p->>'next_follow', '')::date;
  n.deal := coalesce(p->>'deal', 'sale'); n.ptype := p->>'ptype'; n.city := btrim(coalesce(p->>'city', '')); n.max_price := nullif(p->>'max_price', '')::numeric; n.cur := coalesce(p->>'cur', 'USD');
  n.min_m2 := nullif(p->>'min_m2', '')::numeric; n.rooms := nullif(p->>'rooms', '')::int; n.note := btrim(coalesce(p->>'note', '')); n.shared := coalesce((p->>'shared')::boolean, true); n.updated_at := now();
  if k is not null then delete from public.office_needs where id = k; end if;
  insert into public.office_needs select n.*; return n.id;
end $f$;
create or replace function public.office_del_need(p_id uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); begin delete from public.office_needs where id = p_id and office_id = oid; end $f$;

create or replace function public.office_invite(p_code text) returns text language plpgsql security definer set search_path to '' as $f$
declare oid uuid; m record;
begin
  select id into oid from public.offices where owner_id = (select auth.uid()) and status = 'approved'; if oid is null then raise exception 'office_only'; end if;
  select id, full_name, role into m from public.profiles where code = private.real_code(p_code) and merged_into is null; if m.id is null or m.id = (select auth.uid()) then raise exception 'buyer_code_bad'; end if;
  if (select count(*) from public.office_staff where office_id = oid) >= 50 then raise exception 'too_many'; end if;
  insert into public.office_staff(office_id, member_id) values (oid, m.id) on conflict do nothing; return m.full_name;
end $f$;
create or replace function public.office_answer(p_office uuid, p_ok boolean) returns void language plpgsql security definer set search_path to '' as $f$
begin
  if p_ok then
    if private.office_of((select auth.uid())) is not null then raise exception 'office_already'; end if;
    update public.office_staff set accepted = true where office_id = p_office and member_id = (select auth.uid());
  else delete from public.office_staff where office_id = p_office and member_id = (select auth.uid()); end if;
end $f$;
create or replace function public.office_remove(p_member uuid) returns void language plpgsql security definer set search_path to '' as $f$
begin delete from public.office_staff s using public.offices o where o.id = s.office_id and o.owner_id = (select auth.uid()) and s.member_id = p_member; end $f$;

create or replace function public.office_buy(p_plan text, p_period text, p_item uuid, p_video boolean, p_method text, p_ref text) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); r jsonb; v numeric; n int := 1;
begin
  select office_rules into r from public.settings where id = 1;
  if p_plan = 'single' then
    if not exists (select 1 from public.office_items where id = p_item and office_id = oid and pub = 'ok' and state <> 'sold') then raise exception 'not_approved'; end if;
    p_period := 'month'; v := (r->>'single')::numeric + case when p_video then (r->>'video')::numeric else 0 end;
  else p_item := null; p_video := true; v := (r->'plans'->p_plan->>case when p_period = 'year' then 'y' else 'm' end)::numeric; n := (r->'plans'->p_plan->>'n')::int; end if;
  if v is null or p_period not in ('month', 'year') then raise exception 'bad_value'; end if;
  if coalesce(p_method, '') not in ('cash', 'bank', 'wallet', 'card') then raise exception 'payment_required'; end if;
  if p_method <> 'cash' and length(btrim(coalesce(p_ref, ''))) < 3 then raise exception 'pay_ref_required'; end if;
  begin
    insert into public.office_ads(office_id, plan, period, item_id, video, slots, amount, pay_method, pay_ref) values (oid, p_plan, p_period, p_item, coalesce(p_video, false), n, v, p_method, left(btrim(coalesce(p_ref, '')), 80));
  exception when unique_violation then raise exception 'act_pending'; end;
end $f$;

create or replace function public.office_desk() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return jsonb_build_object('rules', (select office_rules from public.settings where id = 1), 'total', (select coalesce(sum(amount), 0) from public.office_ads where status = 'approved'),
    'month', (select coalesce(sum(amount), 0) from public.office_ads where status = 'approved' and decided_at >= date_trunc('month', now())),
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'deal', i.deal, 'ptype', i.ptype, 'title', i.title, 'city', i.city, 'place', i.place, 'price', i.price, 'cur', i.cur, 'm2', i.m2, 'rooms', i.rooms, 'details', i.details, 'images', i.images, 'video', i.video, 'commission_pct', i.commission_pct, 'office', o.name, 'phone', o.phone) order by i.updated_at)
      from public.office_items i join public.offices o on o.id = i.office_id where i.pub = 'pending'), '[]'),
    'ads', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'plan', a.plan, 'period', a.period, 'amount', a.amount, 'method', a.pay_method, 'ref', a.pay_ref, 'office', o.name, 'item', (select title from public.office_items where id = a.item_id)) order by a.created_at)
      from public.office_ads a join public.offices o on o.id = a.office_id where a.status = 'pending'), '[]'),
    'offices', coalesce((select jsonb_agg(jsonb_build_object('name', o.name, 'city', o.city, 'live', (select count(*) from private.office_live(o.id)), 'items', (select count(*) from public.office_items i where i.office_id = o.id), 'tier', private.office_tier(o.id),
      'plan', (select a.plan from public.office_ads a where a.office_id = o.id and a.status = 'approved' and a.plan <> 'single' and a.ends_at > now() order by a.slots desc limit 1), 'paid', (select coalesce(sum(amount), 0) from public.office_ads a where a.office_id = o.id and a.status = 'approved')) order by o.name) from public.offices o where o.status = 'approved'), '[]'));
end $f$;
create or replace function public.office_decide_item(p_id uuid, p_ok boolean, p_note text) returns void language plpgsql security definer set search_path to '' as $f$
declare o uuid;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  update public.office_items set pub = case when p_ok then 'ok' else 'rejected' end, pub_note = left(coalesce(p_note, ''), 300), pub_at = case when p_ok then coalesce(pub_at, now()) else pub_at end where id = p_id and pub in ('pending', 'ok') returning office_id into o;
  if o is null then raise exception 'not_pending'; end if;
  if p_ok then perform private.office_put_listing(p_id); end if; perform private.office_sync(o);
end $f$;
create or replace function public.office_decide_ad(p_id uuid, p_ok boolean, p_ref text) returns void language plpgsql security definer set search_path to '' as $f$
declare a public.office_ads; r text; f timestamptz; x uuid;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  select * into a from public.office_ads where id = p_id and status = 'pending' for update; if a.id is null then raise exception 'not_pending'; end if;
  if not p_ok then update public.office_ads set status = 'rejected', decided_at = now() where id = p_id; return; end if;
  r := coalesce(nullif(btrim(coalesce(p_ref, '')), ''), a.pay_ref); if length(r) < 3 then raise exception 'receipt_required'; end if;
  if exists (select 1 from public.office_ads where status = 'approved' and lower(btrim(pay_ref)) = lower(r)) then raise exception 'code_used'; end if;
  -- the same thing bought again starts when the running one ends; a different package starts now
  select greatest(now(), max(ends_at)) into f from public.office_ads where office_id = a.office_id and status = 'approved' and plan = a.plan and item_id is not distinct from a.item_id;
  f := coalesce(f, now());
  update public.office_ads set status = 'approved', pay_ref = left(r, 80), decided_at = now(), starts_at = f, ends_at = f + case when a.period = 'year' then interval '1 year' else interval '1 month' end where id = p_id;
  for x in select id from public.office_items where office_id = a.office_id and pub = 'ok' and listing_id is not null loop perform private.office_put_listing(x); end loop;
  perform private.office_sync(a.office_id);
end $f$;
create or replace function public.office_set_rules(p jsonb) returns void language plpgsql security definer set search_path to '' as $f$
declare k text; t jsonb; last int := -1; lp numeric := 0;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  if not coalesce((p->>'single')::numeric between 0 and 10000 and (p->>'video')::numeric between 0 and 10000, false) then raise exception 'bad_value'; end if;
  foreach k in array array['small', 'medium', 'large'] loop
    if not coalesce((p->'plans'->k->>'n')::int between 1 and 1000 and (p->'plans'->k->>'m')::numeric between 0 and 100000 and (p->'plans'->k->>'y')::numeric between 0 and 1000000, false) then raise exception 'bad_value'; end if; end loop;
  if jsonb_array_length(p->'tiers') <> 3 or (p->'tiers'->0->>0)::int <> 0 then raise exception 'bad_value'; end if;
  for t in select * from jsonb_array_elements(p->'tiers') loop
    if not coalesce((t->>0)::int > last and (t->>1)::numeric between greatest(lp, 50) and 90, false) then raise exception 'bad_value'; end if; last := (t->>0)::int; lp := (t->>1)::numeric; end loop;
  update public.settings set office_rules = jsonb_build_object('single', p->'single', 'video', p->'video', 'plans', p->'plans', 'tiers', p->'tiers'), updated_at = now() where id = 1;
end $f$;
-- the office's own page for its customers: only what is paid and published
create or replace function public.office_page(p_code text) returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('name', o.name, 'logo', o.logo_url, 'city', o.city, 'phone', o.phone, 'code', p.code,
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'deal', i.deal, 'ptype', i.ptype, 'title', i.title, 'city', i.city, 'place', i.place, 'price', i.price, 'cur', i.cur, 'm2', i.m2, 'rooms', i.rooms, 'details', i.details, 'images', i.images, 'video', coalesce(l.tour_url, ''), 'state', i.state) order by i.pub_at desc)
      from public.office_items i join public.listings l on l.id = i.listing_id and l.active join private.office_live(o.id) v on v.item_id = i.id), '[]'))
  from public.offices o join public.profiles p on p.id = o.owner_id where o.status = 'approved' and p.code = private.real_code(p_code) $f$;

do $x$ declare f record; begin
  for f in select p.oid::regprocedure s, n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname in ('office_room','office_save_item','office_item_state','office_del_item','office_ask_pub','office_save_need','office_del_need','office_invite','office_answer','office_remove','office_buy','office_desk','office_decide_item','office_decide_ad','office_set_rules','office_page','office_of','office_need','office_tier','office_live','office_sync','office_sync_all','office_put_listing') loop
    execute 'revoke all on function ' || f.s || ' from public, anon, authenticated';
    if f.nspname = 'public' then execute 'grant execute on function ' || f.s || ' to authenticated' || case when f.proname = 'office_page' then ', anon' else '' end; end if;
  end loop; end $x$;

-- money: the office's share comes off the commission first; the tax and the plan are counted on Rasl's part
create or replace function private.sales_office() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  select office_id into new.office_id from public.listings where id = new.listing_id;
  if new.office_id is null then new.office_pct := null; return new; end if;
  if tg_op = 'UPDATE' and old.status = 'approved' and old.deal = 'sale' and old.office_pct is not null then new.office_pct := old.office_pct; else new.office_pct := private.office_tier(new.office_id); end if;
  new.pool := round(new.commission * (100 - new.office_pct) / 100, 2);
  new.pool := round((new.pool - private.sale_tax(new.listing_id, new.amount, new.pool)) * (100 - coalesce((select company_pct from public.settings where id = 1), 15)) / 100, 2);
  return new;
end $f$;
drop trigger if exists sales_f_office on public.sales;
create trigger sales_f_office before insert or update on public.sales for each row execute function private.sales_office();
create or replace function private.sales_office_item() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.office_id is null then return null; end if;
  update public.office_items set state = case when new.status = 'approved' and new.deal = 'sale' then 'sold' when new.status = 'approved' then 'reserved' else 'available' end
   where listing_id = new.listing_id and (new.status = 'approved' or old.status = 'approved');
  perform private.office_sync(new.office_id); return null;
end $f$;
drop trigger if exists sales_zc_office on public.sales;
create trigger sales_zc_office after update of status, deal on public.sales for each row execute function private.sales_office_item();
do $x$ declare d text; e text; begin
  select pg_get_functiondef('private.sale_payout()'::regprocedure) into d;
  if d not like '%office_pct%' then
    e := replace(d, E'    c := coalesce(new.commission, 0);\n', E'    c := coalesce(new.commission, 0);\n    if new.office_id is not null and new.office_pct > 0 then\n      v_amt := round(c * new.office_pct / 100, 2);\n      insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) select new.id, o.owner_id, ''office'', 0, new.office_pct, v_amt from public.offices o where o.id = new.office_id;\n      c := c - v_amt;\n    end if;\n');
    if e = d then raise exception 'sale_payout not patched'; end if; execute e;
  end if;
  select pg_get_functiondef('private.contract_tax_row()'::regprocedure) into d;
  if d not like '%office_pct%' then
    e := replace(d, 'coalesce(new.commission,0)', 'round(coalesce(new.commission,0) * (100 - coalesce(new.office_pct,0)) / 100, 2)');
    if e = d then raise exception 'contract_tax_row not patched'; end if; execute e;
  end if;
end $x$;

-- Nothing is free: the room opens when its monthly or yearly payment (or a publishing package) is confirmed. Rasl's own office is always open.
update public.settings set office_rules = '{"room":{"m":10,"y":100,"items":50,"clients":500,"staff":5}}'::jsonb || office_rules where id = 1;
alter table public.office_ads drop constraint if exists office_ads_plan_check;
alter table public.office_ads add constraint office_ads_plan_check check (plan in ('room', 'single', 'small', 'medium', 'large'));
create or replace function private.office_paid(p uuid) returns timestamptz language sql stable security definer set search_path to '' as $f$
  select case when (select m.role from public.offices o join public.profiles m on m.id = o.owner_id where o.id = p) = 'owner' then 'infinity'::timestamptz
    else (select max(ends_at) from public.office_ads where office_id = p and status = 'approved' and plan <> 'single' and starts_at <= now() and ends_at > now()) end $f$;
create or replace function private.office_limit(p uuid, k text) returns int language sql stable security definer set search_path to '' as $f$
  select greatest((s.office_rules->'room'->>k)::int, case when k = 'items' then 2 * coalesce((select max(slots) from public.office_ads where office_id = p and status = 'approved' and plan <> 'single' and starts_at <= now() and ends_at > now()), 0) end)
  from public.settings s where s.id = 1 $f$;
create or replace function private.office_need() returns uuid language plpgsql stable security definer set search_path to '' as $f$
declare o uuid := private.office_of((select auth.uid()));
begin if o is null then raise exception 'office_only'; end if; if private.office_paid(o) is null then raise exception 'room_closed'; end if; return o; end $f$;
do $x$ declare r record; d text; e text; begin
  for r in select * from (values
    ('private.office_live(uuid)', 'from a where plan <> ''single''', 'from a where plan not in (''single'', ''room'')'),
    ('public.office_buy(text,text,uuid,boolean,text,text)', 'oid uuid := private.office_need();', 'oid uuid := private.office_of((select auth.uid()));'),
    ('public.office_buy(text,text,uuid,boolean,text,text)', 'if p_plan = ''single'' then', 'if oid is null then raise exception ''office_only''; end if;
  if p_plan = ''room'' then p_item := null; p_video := false; n := 0; v := (r->''room''->>case when p_period = ''year'' then ''y'' else ''m'' end)::numeric;
  elsif p_plan = ''single'' then
    if private.office_paid(oid) is null then raise exception ''room_closed''; end if;'),
    ('public.office_save_item(jsonb)', 'where office_id = oid) >= 1000', 'where office_id = oid and state <> ''sold'') >= private.office_limit(oid, ''items'')'),
    ('public.office_save_need(jsonb)', 'where office_id = oid) >= 2000', 'where office_id = oid and stage not in (''won'', ''lost'')) >= private.office_limit(oid, ''clients'')'),
    ('public.office_invite(text)', 'where office_id = oid) >= 50', 'where office_id = oid) >= private.office_limit(oid, ''staff'')'),
    ('public.office_invite(text)', 'select id, full_name, role into m', 'if private.office_paid(oid) is null then raise exception ''room_closed''; end if;
  select id, full_name, role into m'),
    ('public.office_room()', 'select * into o from public.offices where id = oid;', 'select * into o from public.offices where id = oid;
  r := r || jsonb_build_object(''closed'', private.office_paid(oid) is null, ''room_until'', nullif(private.office_paid(oid), ''infinity''), ''limits'', jsonb_build_object(''items'', private.office_limit(oid, ''items''), ''clients'', private.office_limit(oid, ''clients''), ''staff'', private.office_limit(oid, ''staff'')));'),
    ('public.office_room()', 'where i.office_id = oid), ''[]'')', 'where i.office_id = oid and private.office_paid(oid) is not null), ''[]'')'),
    ('public.office_room()', 'where n.office_id = oid), ''[]'')', 'where n.office_id = oid and private.office_paid(oid) is not null), ''[]'')'),
    ('public.office_room()', 'where i.office_id <> oid and i.shared', 'where private.office_paid(oid) is not null and private.office_paid(f.id) is not null and i.updated_at > now() - interval ''30 days'' and i.office_id <> oid and i.shared'),
    ('public.office_room()', 'where n.office_id <> oid and n.shared', 'where private.office_paid(oid) is not null and private.office_paid(f.id) is not null and n.updated_at > now() - interval ''30 days'' and n.office_id <> oid and n.shared'),
    ('public.office_desk()', 'jsonb_build_object(''name'', o.name, ''city'', o.city,', 'jsonb_build_object(''id'', o.id, ''on'', o.status = ''approved'', ''own'', private.office_paid(o.id) = ''infinity'', ''until'', nullif(private.office_paid(o.id), ''infinity''), ''name'', o.name, ''city'', o.city,'),
    ('public.office_desk()', 'where o.status = ''approved''), ''[]'')', 'where o.status = ''approved'' or (o.status = ''rejected'' and exists (select 1 from public.office_ads a where a.office_id = o.id and a.status = ''approved''))), ''[]'')'),
    ('public.office_set_rules(jsonb)', 'foreach k in array', 'if not coalesce((p->''room''->>''m'')::numeric between 1 and 10000 and (p->''room''->>''y'')::numeric between 1 and 100000 and (p->''room''->>''items'')::int between 1 and 1000 and (p->''room''->>''clients'')::int between 1 and 5000 and (p->''room''->>''staff'')::int between 1 and 50, false) then raise exception ''bad_value''; end if;
  foreach k in array'),
    ('public.office_set_rules(jsonb)', 'jsonb_build_object(''single'', p->''single''', 'jsonb_build_object(''room'', p->''room'', ''single'', p->''single''')
  ) t(f, a, b) loop
    select pg_get_functiondef(r.f::regprocedure) into d;
    if position(r.b in d) = 0 then e := replace(d, r.a, r.b); if e = d then raise exception 'not patched: % / %', r.f, r.a; end if; execute e; end if;
  end loop; end $x$;
-- "still available": puts a property or a request back on the board for 30 more days
create or replace function public.office_fresh(p_id uuid) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid := private.office_need(); begin
  update public.office_items set updated_at = now() where id = p_id and office_id = oid; update public.office_needs set updated_at = now() where id = p_id and office_id = oid; end $f$;
-- the owner of Rasl takes something off the board, or stops an office and lets it work again; nothing is deleted
create or replace function public.office_hide(p_id uuid) returns void language plpgsql security definer set search_path to '' as $f$
begin if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  update public.office_items set shared = false where id = p_id; update public.office_needs set shared = false where id = p_id; end $f$;
create or replace function public.office_power(p_id uuid, p_on boolean) returns void language plpgsql security definer set search_path to '' as $f$
begin if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  update public.offices set status = case when p_on then 'approved' else 'rejected' end, reviewed_at = now() where id = p_id and owner_id <> (select auth.uid()); end $f$;
revoke all on function private.office_paid(uuid), private.office_limit(uuid, text), public.office_fresh(uuid), public.office_hide(uuid), public.office_power(uuid, boolean) from public, anon, authenticated;
grant execute on function public.office_fresh(uuid), public.office_hide(uuid), public.office_power(uuid, boolean) to authenticated;

-- An office is registered only with proof: the government licence, passport and national card really uploaded by its owner,
-- and the written acceptance that the office pays its own tax. Checked again when Rasl approves it.
alter table public.offices add column if not exists tax_ok_at timestamptz;
create or replace function private.offices_papers() returns trigger language plpgsql security definer set search_path to '' as $f$
declare p text;
begin
  if (select role from public.profiles where id = new.owner_id) = 'owner' then return new; end if;
  if tg_op = 'UPDATE' then
    new.tax_ok_at := case when old.tax_ok_at is not null then old.tax_ok_at when new.tax_ok_at is not null then now() end;
    if not coalesce(private.is_owner(), false) and (new.passport_path is distinct from old.passport_path or new.id_card_path is distinct from old.id_card_path) then new.status := 'pending'; new.reviewed_at := null; end if;
  elsif new.tax_ok_at is not null then new.tax_ok_at := now(); end if;
  if new.status = 'rejected' then return new; end if;
  foreach p in array array[coalesce(new.license_path, ''), coalesce(new.passport_path, ''), coalesce(new.id_card_path, '')] loop
    if not starts_with(p, new.owner_id::text || '/') or not exists (select 1 from storage.objects where bucket_id = 'kyc' and name = p) then raise exception 'papers_required'; end if;
  end loop;
  if new.tax_ok_at is null then raise exception 'tax_required'; end if;
  return new;
end $f$;
revoke all on function private.offices_papers() from public, anon, authenticated;
drop trigger if exists offices_papers on public.offices;
create trigger offices_papers before insert or update on public.offices for each row execute function private.offices_papers();

-- The office's own team: its agents get a part of the office's share (never of Rasl's), clients are given to agents, every agent has a link,
-- and every sale in the app adds a month to the room.
alter table public.offices add column if not exists agent_pct numeric not null default 40 check (agent_pct between 0 and 90);
alter table public.office_staff add column if not exists pct numeric check (pct between 0 and 90), add column if not exists show_phone boolean not null default false;
alter table public.office_needs add column if not exists agent_id uuid references public.profiles(id) on delete set null;
alter table public.sales add column if not exists team_office_id uuid references public.offices(id) on delete set null,
  add column if not exists agent_id uuid references public.profiles(id) on delete set null, add column if not exists agent_pct numeric check (agent_pct between 0 and 90);
create index if not exists sales_team_office on public.sales(team_office_id);
alter table public.office_ads add column if not exists sale_id uuid unique references public.sales(id) on delete set null;
alter table public.wallet_entries drop constraint if exists wallet_entries_kind_check;
alter table public.wallet_entries add constraint wallet_entries_kind_check check (kind in ('seller','level','office','agent','points','firstline','buyer','buyer_sponsor','rankpool','rankbonus','manager','diamond','diamondbonus'));
-- who sold, for which office and for which part is written down when the sale is recorded; later changes count only for new sales
create or replace function private.sales_team() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  new.team_office_id := private.office_of(new.member_id); new.agent_id := null; new.agent_pct := null;
  if new.office_id is not null then
    select s.member_id, coalesce(s.pct, o.agent_pct) into new.agent_id, new.agent_pct from public.office_staff s join public.offices o on o.id = s.office_id
     where s.office_id = new.office_id and s.member_id = new.member_id and s.accepted;
  end if;
  return new;
end $f$;
drop trigger if exists sales_g_team on public.sales;
create trigger sales_g_team before insert on public.sales for each row execute function private.sales_team();
-- a sale of the office's property, or a sale by somebody of its team, earns one month of the room
create or replace function private.sales_room_month() returns trigger language plpgsql security definer set search_path to '' as $f$
declare oid uuid := coalesce(new.office_id, new.team_office_id); f timestamptz; e timestamptz;
begin
  if oid is null then return null; end if;
  if new.status = 'approved' and new.deal = 'sale' then
    e := private.office_paid(oid); if e = 'infinity' then return null; end if;
    select greatest(now(), e, max(ends_at)) into f from public.office_ads where office_id = oid and status = 'approved' and plan = 'room' and sale_id is distinct from new.id;
    insert into public.office_ads(office_id, plan, period, slots, amount, pay_method, pay_ref, status, decided_at, starts_at, ends_at, sale_id)
    values (oid, 'room', 'month', 0, 0, 'cash', 'SALE-' || new.id, 'approved', now(), f, f + interval '1 month', new.id)
    on conflict (sale_id) do update set status = 'approved', decided_at = now(), starts_at = excluded.starts_at, ends_at = excluded.ends_at where public.office_ads.status <> 'approved';
  else update public.office_ads set status = 'rejected', decided_at = now() where sale_id = new.id and status = 'approved'; end if;
  return null;
end $f$;
drop trigger if exists sales_zd_room on public.sales;
create trigger sales_zd_room after update of status, deal on public.sales for each row when (new.status is distinct from old.status or new.deal is distinct from old.deal) execute function private.sales_room_month();
create or replace function private.office_staff_gone() returns trigger language plpgsql security definer set search_path to '' as $f$
begin update public.office_needs set agent_id = null where office_id = old.office_id and agent_id = old.member_id; return null; end $f$;
drop trigger if exists staff_gone on public.office_staff;
create trigger staff_gone after delete on public.office_staff for each row execute function private.office_staff_gone();
-- the office sets the part of its agents: for all of them (no member), or for one (null puts the one back to the common part)
create or replace function public.office_set_agent(p_member uuid, p_pct numeric) returns void language plpgsql security definer set search_path to '' as $f$
declare oid uuid;
begin
  select id into oid from public.offices where owner_id = (select auth.uid()) and status = 'approved'; if oid is null then raise exception 'office_only'; end if;
  if private.office_paid(oid) is null then raise exception 'room_closed'; end if;
  if p_pct is not null and not (p_pct between 0 and 90) or (p_member is null and p_pct is null) then raise exception 'bad_value'; end if;
  if p_member is null then update public.offices set agent_pct = p_pct where id = oid;
  else update public.office_staff set pct = p_pct where office_id = oid and member_id = p_member; if not found then raise exception 'not_found'; end if; end if;
end $f$;
create or replace function public.office_show_phone(p_on boolean) returns void language plpgsql security definer set search_path to '' as $f$
begin update public.office_staff set show_phone = p_on where member_id = (select auth.uid()) and accepted; end $f$;
do $x$ declare r record; d text; e text; begin
  for r in select * from (values
    ('private.sale_payout()', 'select new.id, o.owner_id, ''office'', 0, new.office_pct, v_amt from public.offices o where o.id = new.office_id;',
     'select new.id, o.owner_id, ''office'', 0, new.office_pct, v_amt - case when new.agent_id is not null then round(v_amt * coalesce(new.agent_pct, 0) / 100, 2) else 0 end from public.offices o where o.id = new.office_id;
      if new.agent_id is not null and round(v_amt * coalesce(new.agent_pct, 0) / 100, 2) > 0 then
        insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, new.agent_id, ''agent'', 0, new.agent_pct, round(v_amt * new.agent_pct / 100, 2));
      end if;'),
    ('public.office_room()', '''name'', f.name)) from public.office_staff s', '''name'', f.name, ''pct'', f.agent_pct)) from public.office_staff s'),
    ('public.office_room()', '''ok'', x.ok, ''boss'', x.boss)', '''ok'', x.ok, ''boss'', x.boss, ''me'', p.id = uid,
        ''pct'', case when uid in (o.owner_id, p.id) and not x.boss then coalesce(x.pct, o.agent_pct) end, ''own_pct'', case when uid = o.owner_id then x.pct end, ''show_phone'', case when p.id = uid then x.show_phone end,
        ''sales'', (select count(*) from public.sales z where z.team_office_id = oid and z.member_id = p.id and z.status = ''approved'' and z.deal = ''sale'' and coalesce(z.decided_at, z.created_at) > now() - interval ''12 months''),
        ''month'', (select count(*) from public.sales z where z.team_office_id = oid and z.member_id = p.id and z.status = ''approved'' and z.deal = ''sale'' and coalesce(z.decided_at, z.created_at) >= date_trunc(''month'', now())),
        ''clients'', (select count(*) from public.office_needs z where z.office_id = oid and z.agent_id = p.id and z.stage not in (''won'', ''lost'')),
        ''earned'', case when uid in (o.owner_id, p.id) then (select coalesce(sum(w.amount), 0) from public.wallet_entries w join public.sales z on z.id = w.sale_id where z.office_id = oid and w.member_id = p.id and w.kind in (''agent'', ''office'')) end)'),
    ('public.office_room()', 'select o.owner_id id, true ok, true boss union all select member_id, accepted, false from', 'select o.owner_id id, true ok, true boss, null::numeric pct, false show_phone union all select member_id, accepted, false, pct, show_phone from'),
    ('public.office_room()', '''mine'', o.owner_id = uid,', '''mine'', o.owner_id = uid, ''agent_pct'', case when o.owner_id = uid then o.agent_pct end,'),
    ('public.office_room()', '''slots'', a.slots)', '''slots'', a.slots, ''sale'', a.sale_id is not null)'),
    ('public.office_save_need(jsonb)', 'if k is not null then delete', 'n.agent_id := nullif(p->>''agent_id'', '''')::uuid;
  if n.agent_id is not null and private.office_of(n.agent_id) is distinct from oid then raise exception ''bad_value''; end if;
  if k is not null then delete')
  ) t(f, a, b) loop
    select pg_get_functiondef(r.f::regprocedure) into d;
    if position(r.b in d) = 0 then e := replace(d, r.a, r.b); if e = d then raise exception 'not patched: % / %', r.f, r.a; end if; execute e; end if;
  end loop; end $x$;
-- the office's page through the link of one of its agents: the agent's name, and the agent's phone only if the agent allowed it
create or replace function public.office_page_agent(p_code text, p_agent text) returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('name', trim(m.full_name || ' ' || coalesce(m.last_name, '')), 'phone', case when s.show_phone then m.phone end)
  from public.offices o join public.profiles b on b.id = o.owner_id join public.office_staff s on s.office_id = o.id and s.accepted join public.profiles m on m.id = s.member_id
  where o.status = 'approved' and private.office_paid(o.id) is not null and b.code = private.real_code(p_code) and m.code = private.real_code(p_agent) $f$;
revoke all on function private.sales_team(), private.sales_room_month(), private.office_staff_gone(), public.office_set_agent(uuid, numeric), public.office_show_phone(boolean), public.office_page_agent(text, text) from public, anon, authenticated;
grant execute on function public.office_set_agent(uuid, numeric), public.office_show_phone(boolean) to authenticated;
grant execute on function public.office_page_agent(text, text) to anon, authenticated;
-- the shown end of the room counts the months that follow the present one
do $x$ declare d text; e text; begin
  select pg_get_functiondef('public.office_room()'::regprocedure) into d;
  e := replace(d, '''room_until'', nullif(private.office_paid(oid), ''infinity'')', '''room_until'', case when private.office_paid(oid) < ''infinity'' then greatest(private.office_paid(oid), (select max(z.ends_at) from public.office_ads z where z.office_id = oid and z.status = ''approved'' and z.plan <> ''single'')) end');
  if e = d and position('z.plan <> ''single''' in d) = 0 then raise exception 'not patched'; end if; execute e; end $x$;
-- when a sale is undone its month goes away and the months after it move forward, so that a paid room never has a gap
do $x$ declare d text; e text; begin
  select pg_get_functiondef('private.sales_room_month()'::regprocedure) into d;
  e := replace(d, 'else update public.office_ads set status = ''rejected'', decided_at = now() where sale_id = new.id and status = ''approved''; end if;',
  'else
    update public.office_ads set status = ''rejected'', decided_at = now() where sale_id = new.id and status = ''approved'' returning greatest(starts_at, now()), ends_at into f, e;
    if f < e then update public.office_ads set starts_at = starts_at - (e - f), ends_at = ends_at - (e - f) where office_id = oid and status = ''approved'' and plan = ''room'' and starts_at >= e; end if;
  end if;');
  if e = d and position('f < e' in d) = 0 then raise exception 'not patched'; end if; execute e; end $x$;
-- a month that is moved forward stays a whole month
do $x$ declare d text; e text; begin
  select pg_get_functiondef('private.sales_room_month()'::regprocedure) into d;
  e := replace(d, 'ends_at = ends_at - (e - f) where', 'ends_at = greatest(ends_at - (e - f), starts_at - (e - f) + case when period = ''year'' then interval ''1 year'' else interval ''1 month'' end) where');
  if e = d and position('interval ''1 year''' in d) = 0 then raise exception 'not patched'; end if; execute e; end $x$;
