-- Activation of a member (who may be paid from the team) and the identity rule that never bends.
-- Active until the latest of: the free trial after joining, N days after the member's own confirmed sale or purchase or a purchase
-- by somebody they brought directly, and any activation they paid for. A paid activation pays nobody: no sponsor share, no points.
alter table public.settings add column if not exists trial_days integer not null default 30 check (trial_days between 0 and 365),
  add column if not exists act_prices jsonb not null default '{"3":15,"6":25,"12":40}';

create table if not exists public.activations (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  months integer not null check (months in (3, 6, 12)),
  amount numeric not null check (amount >= 0),
  pay_method text not null check (pay_method in ('cash', 'bank', 'wallet', 'card')),
  pay_ref text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text not null default '',
  created_at timestamptz not null default now(), decided_at timestamptz, starts_at timestamptz, ends_at timestamptz);
create index if not exists activations_member_idx on public.activations(member_id);
create unique index if not exists activations_one_pending on public.activations(member_id) where status = 'pending';
create unique index if not exists activations_ref_once on public.activations(lower(btrim(pay_ref))) where status = 'approved' and btrim(pay_ref) <> '';
alter table public.activations enable row level security;
revoke all on public.activations from anon, authenticated;
grant select on public.activations to authenticated;
drop policy if exists act_read on public.activations;
create policy act_read on public.activations for select to authenticated using (member_id = (select auth.uid()) or (select private.is_owner()));

create or replace function private.active_until(p uuid, out until timestamptz, out why text)
 language sql stable security definer set search_path to '' as $f$
  select x.u, x.w from public.profiles m cross join public.settings s cross join lateral (
      select greatest(m.created_at, s.activity_from) + make_interval(days => s.trial_days) u, 'trial' w
      union all select max(a.ends_at), 'paid' from public.activations a where a.member_id = m.id and a.status = 'approved'
      union all select max(coalesce(d.decided_at, d.created_at)) + make_interval(days => s.activity_days), 'deal' from public.sales d
        where d.status = 'approved' and d.deal = 'sale' and (d.member_id = m.id or d.buyer_id = m.id
          or exists (select 1 from public.profiles c where c.id = d.buyer_id and c.sponsor_id = m.id))) x
  where m.id = p and s.id = 1 and x.u is not null order by x.u desc limit 1
$f$;
create or replace function private.plan_active(p uuid) returns boolean
 language sql stable security definer set search_path to '' as $f$
  select coalesce((select p1.role = 'owner' or (p1.active and not p1.frozen and p1.merged_into is null and (private.active_until(p1.id)).until > now())
    from public.profiles p1 where p1.id = p), false)
$f$;

create or replace function public.my_activation() returns jsonb
 language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('owner', p.role = 'owner', 'active', private.plan_active(p.id), 'until', u.until, 'why', u.why,
    'trial', s.trial_days, 'days', s.activity_days, 'prices', s.act_prices,
    'kyc', coalesce((select k.status from public.kyc k where k.member_id = p.id), 'none'),
    'last', (select jsonb_build_object('status', a.status, 'months', a.months, 'amount', a.amount, 'note', a.note) from public.activations a where a.member_id = p.id order by a.created_at desc limit 1))
  from public.profiles p cross join public.settings s cross join lateral private.active_until(p.id) u where p.id = (select auth.uid()) and s.id = 1
$f$;
create or replace function public.ask_activation(p_months integer, p_method text, p_ref text) returns void
 language plpgsql security definer set search_path to '' as $f$
declare uid uuid := (select auth.uid()); v numeric;
begin
  if uid is null or not exists (select 1 from public.profiles where id = uid and role <> 'owner' and merged_into is null) then raise exception 'not_allowed'; end if;
  if exists (select 1 from public.profiles where id = uid and frozen) then raise exception 'account_frozen'; end if;
  if exists (select 1 from public.activations where member_id = uid and status = 'pending') then raise exception 'act_pending'; end if;
  select (act_prices->>(p_months::text))::numeric into v from public.settings where id = 1;
  if v is null then raise exception 'act_months'; end if;
  if coalesce(p_method, '') not in ('cash', 'bank', 'wallet', 'card') then raise exception 'payment_required'; end if;
  if p_method <> 'cash' and length(btrim(coalesce(p_ref, ''))) < 3 then raise exception 'pay_ref_required'; end if;
  insert into public.activations(member_id, months, amount, pay_method, pay_ref) values (uid, p_months, v, p_method, left(btrim(coalesce(p_ref, '')), 80));
end $f$;
-- the owner confirms the money; time is added after what the member still has. Nothing is written to any wallet and no points are given.
create or replace function public.decide_activation(p_id uuid, p_ok boolean, p_ref text default '', p_note text default '') returns timestamptz
 language plpgsql security definer set search_path to '' as $f$
declare a record; f timestamptz; r text;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  select * into a from public.activations where id = p_id and status = 'pending' for update;
  if a.id is null then raise exception 'not_pending'; end if;
  if not p_ok then
    update public.activations set status = 'rejected', note = left(coalesce(p_note, ''), 300), decided_at = now() where id = p_id; return null;
  end if;
  r := coalesce(nullif(btrim(coalesce(p_ref, '')), ''), a.pay_ref);
  if length(r) < 3 then raise exception 'receipt_required'; end if;
  if exists (select 1 from public.activations where status = 'approved' and lower(btrim(pay_ref)) = lower(r)) then raise exception 'code_used'; end if;
  f := greatest(now(), (private.active_until(a.member_id)).until);
  update public.activations set status = 'approved', pay_ref = left(r, 80), decided_at = now(), starts_at = f, ends_at = f + make_interval(months => a.months) where id = p_id returning ends_at into f;
  update public.profiles set active = true, active_at = now() where id = a.member_id and not active and merged_into is null;
  return f;
end $f$;
create or replace function public.activation_desk() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return (select jsonb_build_object('trial', s.trial_days, 'days', s.activity_days, 'prices', s.act_prices,
    'total', (select coalesce(sum(amount), 0) from public.activations where status = 'approved'),
    'pending', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', trim(p.full_name || ' ' || coalesce(p.last_name, '')), 'code', p.code, 'months', a.months, 'amount', a.amount, 'method', a.pay_method, 'ref', a.pay_ref, 'at', a.created_at) order by a.created_at)
      from public.activations a join public.profiles p on p.id = a.member_id where a.status = 'pending'), '[]'::jsonb)) from public.settings s where s.id = 1);
end $f$;
create or replace function public.set_activation_rules(p_trial integer, p_days integer, p3 numeric, p6 numeric, p12 numeric) returns void
 language plpgsql security definer set search_path to '' as $f$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  if p_trial is null or p_days is null or p3 is null or p6 is null or p12 is null or least(p3, p6, p12) < 0 or greatest(p3, p6, p12) > 1000 then raise exception 'bad_value'; end if;
  update public.settings set trial_days = p_trial, activity_days = p_days, act_prices = jsonb_build_object('3', p3, '6', p6, '12', p12), updated_at = now() where id = 1;
end $f$;
revoke all on function public.my_activation(), public.ask_activation(integer, text, text), public.decide_activation(uuid, boolean, text, text), public.activation_desk(), public.set_activation_rules(integer, integer, numeric, numeric, numeric) from public, anon;
grant execute on function public.my_activation(), public.ask_activation(integer, text, text), public.decide_activation(uuid, boolean, text, text), public.activation_desk(), public.set_activation_rules(integer, integer, numeric, numeric, numeric) to authenticated;
revoke all on function private.active_until(uuid) from public, anon, authenticated;

create or replace function public.commission_plan() returns jsonb
 language sql stable security definer set search_path to '' as $f$
  select case when (select auth.uid()) is null then jsonb_build_object('buyer', s.buyer_pct, 'tax', s.tax_pct, 'taxBase', s.tax_base, 'def', s.default_commission_pct)
    else jsonb_build_object('company', s.company_pct, 'buyer', s.buyer_pct, 'sponsor', s.buyer_sponsor_pct, 'seller', s.seller_share_pct,
      'first', s.firstline_pct, 'point', s.point_value, 'def', s.default_commission_pct, 'tax', s.tax_pct, 'taxBase', s.tax_base,
      'diamond', s.diamond_pct, 'days', s.activity_days, 'trial', s.trial_days,
      'levels', coalesce((select jsonb_agg(l.pct order by l.level) from public.plan_levels l), '[]'::jsonb),
      'ranks', coalesce((select jsonb_agg(jsonb_build_object('n', r.name, 'pv', r.pv, 'p', r.bonus_pct, 's', r.shares, 'legs', r.legs, 'lr', r.leg_rank) order by r.pv) from public.plan_ranks r), '[]'::jsonb)) end
  from public.settings s where s.id = 1
$f$;
create or replace function public.plan_people() returns table(code text, team_points numeric, own_recent numeric, rank integer, active boolean, until date)
 language sql stable security definer set search_path to '' as $f$
  with recursive t as (select p.id, 0 d from public.profiles p where p.id = (select auth.uid())
    union all select c.id, t.d + 1 from public.profiles c join t on c.sponsor_id = t.id where t.d < 1000),
  tp as (select * from private.member_ranks())
  select p.code, tp.pts, private.own_points_recent(p.id), case when p.role = 'owner' then 0 else tp.pos end, private.plan_active(p.id),
    case when p.role = 'owner' then null else (private.active_until(p.id)).until::date end
  from t join public.profiles p on p.id = t.id join tp on tp.member_id = p.id where p.merged_into is null
$f$;
-- the older paid "leadership" request no longer gives points either
create or replace function public.decide_leader(p_id uuid, p_ok boolean, p_note text) returns void
 language plpgsql security definer set search_path to '' as $f$
declare m uuid;
begin
  if not private.is_owner() then raise exception 'owner_only'; end if;
  select member_id into m from public.leader_requests where id = p_id and status = 'pending';
  if m is null then raise exception 'not_pending'; end if;
  if p_ok then update public.profiles set active = true, active_at = now() where id = m; end if;
  update public.leader_requests set status = case when p_ok then 'approved' else 'rejected' end, note = left(coalesce(p_note, ''), 300), decided_at = now() where id = p_id;
end $f$;

-- ===== The identity rule. It holds for everybody, the owner included. =====
-- 1) one identity document, one account  2) the buyer's account, the document and the contract are the same person
-- 3) nobody is moved to another sponsor once they have a confirmed reservation or sale  4) no money leaves without a checked identity
create or replace function private.doc_norm(t text) returns text language sql immutable set search_path to '' as $f$
  select regexp_replace(upper(translate(coalesce(t, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')), '[^0-9[:alpha:]]', '', 'g') $f$;
create or replace function private.first_name(t text) returns text language sql immutable set search_path to '' as $f$
  select split_part(btrim(regexp_replace(translate(lower(coalesce(t, '')), 'أإآٱيىكةەھؤ' || chr(8204) || chr(1600), 'ااااییکهههو'), '[ً-ْ]', '', 'g')), ' ', 1) $f$;
create unique index if not exists kyc_doc_one on public.kyc (private.doc_norm(doc_number)) where private.doc_norm(doc_number) <> '';

create or replace function private.identity_check(p_sale uuid, p_buyer uuid) returns void
 language plpgsql stable security definer set search_path to '' as $f$
declare i jsonb; d text; ty text;
begin
  if p_buyer is null then raise exception 'identity_required'; end if;
  i := private.sale_buyer_identity(p_sale); d := private.doc_norm(i->>'doc_number'); ty := coalesce(i->>'doc_type', '');
  if length(d) < 3 or length(btrim(coalesce(i->>'name', ''))) < 3 or i->>'kyc_status' = 'rejected' then raise exception 'identity_required'; end if;
  if exists (select 1 from public.kyc k where k.member_id <> p_buyer and private.doc_norm(k.doc_number) = d)
     or exists (select 1 from public.sale_buyers b join public.sales s on s.id = b.sale_id where s.id <> p_sale and s.status = 'approved' and s.buyer_id <> p_buyer and private.doc_norm(b.doc_number) = d)
  then raise exception 'identity_other'; end if;
  if exists (select 1 from public.kyc k where k.member_id = p_buyer and k.status <> 'rejected' and k.doc_type = ty and private.doc_norm(k.doc_number) <> d)
     or exists (select 1 from public.sale_buyers b join public.sales s on s.id = b.sale_id where s.id <> p_sale and s.status = 'approved' and s.buyer_id = p_buyer and b.doc_type = ty and private.doc_norm(b.doc_number) not in ('', d))
  then raise exception 'identity_mismatch'; end if;
  if private.first_name(i->>'name') <> private.first_name(i->>'member_name') then raise exception 'identity_name'; end if;
end $f$;
create or replace function private.sales_identity() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if tg_op = 'INSERT' then
    if new.status = 'approved' and new.deal = 'sale' then raise exception 'identity_required'; end if;
  elsif new.status = 'approved' and new.deal = 'sale' and (old.status <> 'approved' or old.deal <> 'sale' or new.buyer_id is distinct from old.buyer_id) then
    if new.buyer_id is distinct from old.buyer_id and old.status = 'approved' then raise exception 'identity_mismatch'; end if;
    perform private.identity_check(new.id, new.buyer_id);
  end if;
  return new;
end $f$;
drop trigger if exists sales_e_identity on public.sales;
create trigger sales_e_identity before insert or update on public.sales for each row execute function private.sales_identity();
-- after the sale is confirmed the buyer's document can't be swapped for somebody else's
create or replace function private.sale_buyers_identity() returns trigger language plpgsql security definer set search_path to '' as $f$
declare s record;
begin
  select id, buyer_id, status, deal into s from public.sales where id = coalesce(new.sale_id, old.sale_id);
  if s.status = 'approved' and s.deal = 'sale' then
    if tg_op = 'UPDATE' and private.doc_norm(old.doc_number) <> '' and private.doc_norm(new.doc_number) <> private.doc_norm(old.doc_number) then raise exception 'identity_mismatch'; end if;
    if tg_op <> 'DELETE' then perform private.identity_check(s.id, s.buyer_id); end if;
  end if;
  return null;
end $f$;
drop trigger if exists sb_identity on public.sale_buyers;
create trigger sb_identity after insert or update on public.sale_buyers for each row execute function private.sale_buyers_identity();

create or replace function private.sponsor_locked(p uuid) returns boolean language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.sales s where s.buyer_id = p and (s.status = 'approved' or s.paid_at is not null)) $f$;
create or replace function private.sponsor_lock() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if new.sponsor_id is distinct from old.sponsor_id and private.sponsor_locked(old.id) then raise exception 'sponsor_locked'; end if;
  return new;
end $f$;
drop trigger if exists zy_sponsor_lock on public.profiles;
create trigger zy_sponsor_lock before update of sponsor_id on public.profiles for each row execute function private.sponsor_lock();

create or replace function private.money_identity() returns trigger language plpgsql security definer set search_path to '' as $f$
begin
  if not exists (select 1 from public.kyc k where k.member_id = coalesce(new.member_id, (select auth.uid())) and k.status = 'approved')
     and not exists (select 1 from public.profiles p where p.id = coalesce(new.member_id, (select auth.uid())) and p.role = 'owner') then raise exception 'kyc_needed'; end if;
  return new;
end $f$;
drop trigger if exists zz_identity on public.withdrawal_requests;
create trigger zz_identity before insert on public.withdrawal_requests for each row execute function private.money_identity();
drop trigger if exists zz_identity on public.payouts;
create trigger zz_identity before insert on public.payouts for each row execute function private.money_identity();
-- private.refs_sync() (one_team.sql): when a code's real owner joins, people already under that code move under them, except those
-- whose sponsor is locked: "... and p.id<>v and p.role<>'owner' and not private.sponsor_locked(p.id)"
