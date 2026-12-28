-- Requests between countries: a member in one country has a buyer for another; a member of that country finds the home.
-- The two share the seller's part of the commission (half each). Everything goes through the functions below; the tables are closed.
alter table public.listings add column if not exists country text not null default 'IQ' check (country ~ '^[A-Z]{2}$');
grant select (country) on public.listings to anon;

create table if not exists public.cross_reps (
  member_id uuid not null references public.profiles(id) on delete cascade, country text not null check (country ~ '^[A-Z]{2}$'),
  license text not null default '' check (length(license) <= 120), ok boolean not null default false, created_at timestamptz not null default now(), primary key (member_id, country));
create table if not exists public.cross_needs (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.profiles(id) on delete cascade,
  from_country text not null check (from_country ~ '^[A-Z]{2}$'), to_country text not null check (to_country ~ '^[A-Z]{2}$'),
  city text not null default '' check (length(city) <= 80), ptype text not null default 'flat' check (ptype in ('flat','villa','house','land','shop','other')),
  budget numeric not null default 0 check (budget >= 0 and budget < 1e10), note text not null default '' check (length(note) <= 400),
  client_name text not null default '' check (length(client_name) <= 80), client_phone text not null default '' check (length(client_phone) <= 40),
  state text not null default 'open' check (state in ('open','taken','closed')), partner_id uuid references public.profiles(id) on delete set null, taken_at timestamptz,
  shared boolean not null default false, sale_id uuid unique references public.sales(id) on delete set null, created_at timestamptz not null default now(), check (partner_id is distinct from member_id));
create index if not exists cross_needs_to on public.cross_needs (to_country, state);
create index if not exists cross_needs_member on public.cross_needs (member_id);
create index if not exists cross_needs_partner on public.cross_needs (partner_id);
alter table public.cross_reps enable row level security; alter table public.cross_needs enable row level security;
revoke all on public.cross_reps, public.cross_needs from anon, authenticated;
drop trigger if exists aa_frozen on public.cross_needs; create trigger aa_frozen before insert or update or delete on public.cross_needs for each row execute function private.frozen_guard();
drop trigger if exists aa_frozen on public.cross_reps; create trigger aa_frozen before insert or update or delete on public.cross_reps for each row execute function private.frozen_guard();

-- the sale: who shares the seller's part, and how much of it
alter table public.sales add column if not exists partner_id uuid references public.profiles(id) on delete set null, add column if not exists partner_pct numeric check (partner_pct between 0 and 100);
create index if not exists sales_partner on public.sales (partner_id) where partner_id is not null;
alter table public.wallet_entries drop constraint if exists wallet_entries_kind_check;
alter table public.wallet_entries add constraint wallet_entries_kind_check check (kind in ('seller','partner','level','office','agent','points','firstline','buyer','buyer_sponsor','rankpool','rankbonus','manager','diamond','diamondbonus'));

do $mig$
declare d text; a text;
begin
  d := pg_get_functiondef('private.sale_payout()'::regprocedure);
  if d not like '%partner_pct%' then
    a := $a$values (new.id, new.member_id, 'seller', 0, s.seller_share_pct, v_amt);$a$;
    if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'sale_payout changed'; end if;
    d := replace(d, a, $b$select new.id, x.m, x.k, 0, s.seller_share_pct * x.p / 100, x.a from (select round(v_amt * coalesce(new.partner_pct, 0) / 100, 2) pa) y,
        lateral (values (new.member_id, 'seller', 100 - case when new.partner_id is null then 0 else coalesce(new.partner_pct, 0) end, v_amt - case when new.partner_id is null then 0 else y.pa end),
                        (new.partner_id, 'partner', coalesce(new.partner_pct, 0), y.pa)) x(m, k, p, a) where x.m is not null and x.a > 0;$b$);
    execute d;
  end if;
  d := pg_get_functiondef('private.sales_team()'::regprocedure);
  if d not like '%partner_id%' then
    a := 'new.agent_id := null; new.agent_pct := null;';
    if position(a in d) = 0 then raise exception 'sales_team changed'; end if;
    execute replace(d, a, a || ' new.partner_id := null; new.partner_pct := null;');
  end if;
end $mig$;

create or replace function private.cross_me() returns uuid language plpgsql stable security definer set search_path to '' as $$
declare u uuid := (select auth.uid());
begin
  if u is null or not exists (select 1 from public.profiles p where p.id = u and p.merged_into is null and not coalesce(p.frozen, false)) then raise exception 'members_only'; end if;
  return u;
end $$;
create or replace function private.cross_who(p uuid) returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object('name', btrim(concat_ws(' ', x.full_name, x.last_name)), 'code', x.code, 'phone', coalesce(x.phone, ''), 'wa', public.rasl_norm_phone(x.phone)) from public.profiles x where x.id = p $$;
revoke all on function private.cross_me(), private.cross_who(uuid) from public, anon, authenticated;

create or replace function public.cross_desk() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare u uuid := private.cross_me(); own boolean := coalesce(private.is_owner(), false);
begin
  return jsonb_build_object('owner', own,
    'reps', (select coalesce(jsonb_agg(jsonb_build_object('c', r.country, 'ok', r.ok, 'license', r.license) order by r.created_at), '[]'::jsonb) from public.cross_reps r where r.member_id = u),
    'cover', (select coalesce(jsonb_object_agg(z.country, z.n), '{}'::jsonb) from (select r.country, count(*) n from public.cross_reps r where r.ok and r.member_id <> u group by 1) z),
    'mine', (select coalesce(jsonb_agg(to_jsonb(n) - 'member_id' - 'partner_id' - 'sale_id' || jsonb_build_object('partner', case when n.state <> 'open' then private.cross_who(n.partner_id) end,
        'sale', (select jsonb_build_object('title', s.title, 'status', s.status, 'deal', s.deal) from public.sales s where s.id = n.sale_id)) order by n.created_at desc), '[]'::jsonb) from public.cross_needs n where n.member_id = u),
    'taken', (select coalesce(jsonb_agg(to_jsonb(n) - 'member_id' - 'partner_id' - 'sale_id' - 'client_name' - 'client_phone' || jsonb_build_object('who', private.cross_who(n.member_id),
        'client_name', case when n.shared then n.client_name end, 'client_phone', case when n.shared then n.client_phone end,
        'sale', (select jsonb_build_object('title', s.title, 'status', s.status, 'deal', s.deal) from public.sales s where s.id = n.sale_id)) order by n.taken_at desc), '[]'::jsonb) from public.cross_needs n where n.partner_id = u),
    'inbox', (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'from_country', n.from_country, 'to_country', n.to_country, 'city', n.city, 'ptype', n.ptype, 'budget', n.budget, 'note', n.note, 'created_at', n.created_at) order by n.created_at desc), '[]'::jsonb)
        from public.cross_needs n where n.state = 'open' and n.member_id <> u and (own or exists (select 1 from public.cross_reps r where r.member_id = u and r.ok and r.country = n.to_country))),
    'sales', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title) order by s.created_at desc), '[]'::jsonb) from public.sales s where s.member_id = u and s.partner_id is null and s.status in ('pending','approved') and not (s.status = 'approved' and s.deal = 'sale')),
    'ask', case when own then (select coalesce(jsonb_agg(private.cross_who(r.member_id) || jsonb_build_object('id', r.member_id, 'c', r.country, 'license', r.license) order by r.created_at), '[]'::jsonb) from public.cross_reps r where not r.ok) end,
    'team', case when own then (select coalesce(jsonb_agg(private.cross_who(r.member_id) || jsonb_build_object('id', r.member_id, 'c', r.country, 'license', r.license) order by r.country), '[]'::jsonb) from public.cross_reps r where r.ok) end,
    'all', case when own then (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'from_country', n.from_country, 'to_country', n.to_country, 'city', n.city, 'ptype', n.ptype, 'budget', n.budget, 'note', n.note, 'state', n.state, 'created_at', n.created_at,
        'who', private.cross_who(n.member_id), 'partner', private.cross_who(n.partner_id), 'sale', (select jsonb_build_object('title', s.title, 'status', s.status, 'deal', s.deal) from public.sales s where s.id = n.sale_id)) order by n.created_at desc), '[]'::jsonb)
        from (select * from public.cross_needs order by created_at desc limit 200) n) end);
end $$;

create or replace function public.cross_add(p_from text, p_to text, p_city text, p_ptype text, p_budget numeric, p_note text, p_client text, p_phone text) returns uuid language plpgsql security definer set search_path to '' as $$
declare u uuid := private.cross_me(); v uuid;
begin
  -- the open text goes to other members: no telephone number or address of the buyer in it
  if concat_ws(' ', p_note, p_city) ~ '@' or regexp_replace(translate(concat_ws(' ', p_note, p_city), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'), '[\s().+-]', '', 'g') ~ '[0-9]{9}' then raise exception 'note_contact'; end if;
  if (select count(*) from public.cross_needs where member_id = u and state <> 'closed') >= 30 then raise exception 'too_many'; end if;
  insert into public.cross_needs (member_id, from_country, to_country, city, ptype, budget, note, client_name, client_phone)
  values (u, upper(p_from), upper(p_to), btrim(coalesce(p_city, '')), p_ptype, coalesce(p_budget, 0), btrim(coalesce(p_note, '')), btrim(coalesce(p_client, '')), btrim(coalesce(p_phone, ''))) returning id into v;
  return v;
end $$;

create or replace function public.cross_rep(p_country text, p_on boolean, p_license text) returns void language plpgsql security definer set search_path to '' as $$
declare u uuid := private.cross_me(); own boolean := coalesce(private.is_owner(), false);
begin
  if not p_on then delete from public.cross_reps where member_id = u and country = upper(p_country); return; end if;
  if (select count(*) from public.cross_reps where member_id = u) >= 5 then raise exception 'too_many'; end if;
  -- the company works in Iraq itself; for another country the owner looks at the licence first
  insert into public.cross_reps (member_id, country, license, ok) values (u, upper(p_country), btrim(coalesce(p_license, '')), own or upper(p_country) = 'IQ') on conflict (member_id, country) do nothing;
end $$;
create or replace function public.cross_rep_decide(p_member uuid, p_country text, p_ok boolean) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  if p_ok then update public.cross_reps set ok = true where member_id = p_member and country = p_country; else delete from public.cross_reps where member_id = p_member and country = p_country; end if;
end $$;

create or replace function public.cross_do(p_id uuid, p_what text, p_sale uuid default null) returns void language plpgsql security definer set search_path to '' as $$
declare u uuid := private.cross_me(); own boolean := coalesce(private.is_owner(), false); n public.cross_needs; s public.sales; v_other uuid;
begin
  select * into n from public.cross_needs where id = p_id for update;
  if n.id is null then raise exception 'gone'; end if;
  if p_what = 'take' then
    if n.member_id = u then raise exception 'own'; end if;
    if not own and not exists (select 1 from public.cross_reps r where r.member_id = u and r.ok and r.country = n.to_country) then raise exception 'not_allowed'; end if;
    if n.state <> 'open' then raise exception 'gone'; end if;
    update public.cross_needs set state = 'taken', partner_id = u, taken_at = now(), shared = false where id = p_id; return;
  end if;
  if u is distinct from n.member_id and u is distinct from n.partner_id and not own then raise exception 'not_allowed'; end if;
  if p_what = 'link' then
    if n.state <> 'taken' or n.partner_id is null or n.sale_id is not null then raise exception 'not_allowed'; end if;
    select * into s from public.sales where id = p_sale for update;
    if s.id is null or not (s.member_id = u or own) or s.member_id not in (n.member_id, n.partner_id) then raise exception 'not_allowed'; end if;
    if s.partner_id is not null or s.status not in ('pending','approved') or (s.status = 'approved' and s.deal = 'sale') then raise exception 'sale_closed'; end if;
    v_other := case when s.member_id = n.member_id then n.partner_id else n.member_id end;
    if s.buyer_id = v_other then raise exception 'partner_is_buyer'; end if;
    update public.sales set partner_id = v_other, partner_pct = 50 where id = s.id;
    update public.cross_needs set sale_id = s.id where id = p_id; return;
  end if;
  if p_what = 'share' or p_what = 'hide' then
    if u is distinct from n.member_id or n.state <> 'taken' then raise exception 'not_allowed'; end if;
    update public.cross_needs set shared = (p_what = 'share') where id = p_id; return;
  end if;
  if n.sale_id is not null and exists (select 1 from public.sales x where x.id = n.sale_id and x.status in ('pending','approved')) then raise exception 'sale_linked'; end if;
  if p_what = 'release' then
    if n.state <> 'taken' then raise exception 'not_allowed'; end if;
    update public.cross_needs set state = 'open', partner_id = null, taken_at = null, shared = false, sale_id = null where id = p_id;
  elsif p_what = 'close' and (u = n.member_id or own) then update public.cross_needs set state = 'closed' where id = p_id;
  elsif p_what = 'reopen' and u = n.member_id and n.state = 'closed' then update public.cross_needs set state = 'open', partner_id = null, taken_at = null, shared = false, sale_id = null where id = p_id;
  elsif p_what = 'delete' and u = n.member_id and n.state <> 'taken' then delete from public.cross_needs where id = p_id;
  else raise exception 'not_allowed'; end if;
end $$;
revoke all on function public.cross_desk(), public.cross_add(text,text,text,text,numeric,text,text,text), public.cross_rep(text,boolean,text), public.cross_rep_decide(uuid,text,boolean), public.cross_do(uuid,text,uuid) from public, anon;
grant execute on function public.cross_desk(), public.cross_add(text,text,text,text,numeric,text,text,text), public.cross_rep(text,boolean,text), public.cross_rep_decide(uuid,text,boolean), public.cross_do(uuid,text,uuid) to authenticated;
