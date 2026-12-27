-- One commission plan for every project, present and future.
-- 1) government tax comes off the commission first; 2) what is left is shared; 3) five manager ranks are paid at any depth
-- (each takes only the difference above the managers below them); 4) someone who is not active keeps their own sale, cashback and
-- points, but their level / sponsor / manager share goes to the managers' treasury, which is shared every week; 5) company expenses.
alter table public.settings add column if not exists activity_days integer not null default 90 check (activity_days between 1 and 730),
  add column if not exists activity_points numeric not null default 50 check (activity_points >= 0),
  add column if not exists activity_from timestamptz not null default now();
alter table public.wallet_entries drop constraint if exists wallet_entries_kind_check;
alter table public.wallet_entries add constraint wallet_entries_kind_check check (kind = any (array['seller','level','office','points','firstline','buyer','buyer_sponsor','rankpool','rankbonus','manager']));

update public.settings set tax_pct = 15, tax_base = 'commission', company_pct = 15, pool_pct = 85, buyer_pct = 50, seller_share_pct = 12, buyer_sponsor_pct = 7,
  firstline_pct = 0, point_value = 1, default_commission_pct = 3, activity_days = 90, activity_points = 50, activity_from = now(), updated_at = now() where id = 1;
update public.plan_levels set pct = case level when 1 then 5 when 2 then 3 when 3 then 2 else 0 end;
update public.plan_ranks set name = 'Supervisor', pv = 100, bonus_pct = 1 where position = 1;
update public.plan_ranks set name = 'Manager', pv = 400, bonus_pct = 2 where position = 2;
update public.plan_ranks set name = 'Senior Manager', pv = 800, bonus_pct = 3 where position = 3;
update public.plan_ranks set name = 'General Manager', pv = 1200, bonus_pct = 4.5 where position = 4;
update public.plan_ranks set name = 'Director', pv = 1800, bonus_pct = 6 where position = 5;

create or replace function private.sale_tax(p_listing uuid, p_amount numeric, p_commission numeric) returns numeric
 language sql stable security definer set search_path to '' as $f$
  select least(round((case when coalesce(pt.tax_base, s.tax_base) = 'commission' then coalesce(p_commission, 0) else coalesce(p_amount, 0) end)
    * coalesce(pt.tax_pct, s.tax_pct, 0) / 100, 2), coalesce(p_commission, 0))
  from public.settings s left join public.project_tax pt on pt.listing_id = p_listing where s.id = 1
$f$;

-- points a person sold or bought themselves within the activity window
create or replace function private.own_points_recent(p uuid) returns numeric
 language sql stable security definer set search_path to '' as $f$
  select coalesce(sum(x.points), 0) from public.sales x, public.settings s
  where s.id = 1 and x.status = 'approved' and x.deal = 'sale' and (x.member_id = p or x.buyer_id = p)
    and coalesce(x.decided_at, x.created_at) > now() - make_interval(days => s.activity_days)
$f$;
create or replace function private.plan_active(p uuid) returns boolean
 language sql stable security definer set search_path to '' as $f$
  select coalesce((select p1.role = 'owner' or (p1.active and not p1.frozen and p1.merged_into is null
      and (greatest(p1.created_at, coalesce(p1.active_at, p1.created_at), s.activity_from) > now() - make_interval(days => s.activity_days)
        or private.own_points_recent(p1.id) >= s.activity_points))
    from public.profiles p1, public.settings s where p1.id = p and s.id = 1), false)
$f$;

create or replace function private.sale_payout() returns trigger
 language plpgsql security definer set search_path to '' as $f$
declare
  s record; c numeric; v_tax numeric; n numeric; v_safe numeric; v_left numeric; v_amt numeric; v_cur uuid; v_next uuid; v_role text;
  v_d integer := 0; v_pct numeric; v_got numeric := 0; v_top numeric; v_bsp uuid;
  v_now boolean := (new.status = 'approved' and new.deal = 'sale');
  v_was boolean := (old.status = 'approved' and old.deal = 'sale');
begin
  if v_now and not v_was then
    delete from public.wallet_entries where sale_id = new.id;
    select * into s from public.settings where id = 1;
    c := coalesce(new.commission, 0);
    -- the tax row of this contract is written just before this trigger; without one, work it out
    select least(t.tax_amount, c) into v_tax from public.contract_taxes t where t.sale_id = new.id;
    v_tax := coalesce(v_tax, private.sale_tax(new.listing_id, new.amount, c), 0);
    n := greatest(c - v_tax, 0);
    v_safe := round(n * coalesce(s.company_pct, 15) / 100, 2);
    v_left := n - v_safe;
    if new.buyer_id is not null then
      v_amt := least(round(n * coalesce(s.buyer_pct, 0) / 100, 2), v_left);
      if v_amt > 0 then
        insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, new.buyer_id, 'buyer', 0, s.buyer_pct, v_amt);
        v_left := v_left - v_amt;
      end if;
      select sponsor_id into v_bsp from public.profiles where id = new.buyer_id;
      v_amt := least(round(n * coalesce(s.buyer_sponsor_pct, 0) / 100, 2), v_left);
      if v_bsp is not null and v_amt > 0 and private.plan_active(v_bsp) then
        insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, v_bsp, 'buyer_sponsor', 0, s.buyer_sponsor_pct, v_amt);
        v_left := v_left - v_amt;
      end if;
      update public.profiles set active = true, active_at = now()
      where id = new.buyer_id and not active and merged_into is null
        and (not private.kyc_required(new.buyer_id) or exists (select 1 from public.kyc where member_id = new.buyer_id and status = 'approved'));
    end if;
    -- the seller's own sale is always paid
    v_amt := least(round(n * coalesce(s.seller_share_pct, 0) / 100, 2), v_left);
    if v_amt > 0 then
      insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, new.member_id, 'seller', 0, s.seller_share_pct, v_amt);
      v_left := v_left - v_amt;
    end if;
    -- upwards from the seller: the fixed levels first, and the manager ranks at any depth
    select coalesce(max(bonus_pct), 0) into v_top from public.plan_ranks;
    select sponsor_id into v_cur from public.profiles where id = new.member_id;
    while v_cur is not null and v_d < 1000 loop
      v_d := v_d + 1;
      select sponsor_id, role into v_next, v_role from public.profiles where id = v_cur;
      select pct into v_pct from public.plan_levels where level = v_d;
      v_amt := least(round(n * coalesce(v_pct, 0) / 100, 2), v_left);
      if v_amt > 0 and private.plan_active(v_cur) then
        insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, v_cur, 'level', v_d, v_pct, v_amt);
        v_left := v_left - v_amt;
      end if;
      if v_role <> 'owner' and v_got < v_top then
        -- the rank held before this sale
        select r.bonus_pct into v_pct from public.plan_ranks r
          where r.pv <= (select tp.pts from private.team_points_all() tp where tp.member_id = v_cur) - coalesce(new.points, 0) order by r.pv desc limit 1;
        if coalesce(v_pct, 0) > v_got then
          v_amt := least(round(n * (v_pct - v_got) / 100, 2), v_left);
          if v_amt > 0 and private.plan_active(v_cur) then
            insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, v_cur, 'manager', v_d, v_pct - v_got, v_amt);
            v_left := v_left - v_amt;
          end if;
          v_got := v_pct;
        end if;
      end if;
      v_cur := v_next;
    end loop;
    -- points always carry money, from the company safe
    v_amt := least(round(coalesce(new.points, 0) * coalesce(s.point_value, 1), 2), v_safe);
    if v_amt > 0 then
      insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, new.member_id, 'points', 0, coalesce(s.point_value, 1), v_amt);
    end if;
    -- whatever had no active owner waits in the managers' treasury
    if v_left > 0 then
      insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount) values (new.id, null, 'rankpool', 0, 0, v_left);
    end if;
  elsif v_was and not v_now then
    delete from public.wallet_entries where sale_id = new.id;
  end if;
  return new;
end $f$;

create or replace function public.distribute_rank_pool() returns table(week_start date, pool numeric, paid numeric, members integer)
 language plpgsql security definer set search_path to '' as $f$
declare v_week date := date_trunc('week', now())::date; v_bal numeric; v_id uuid; v_paid numeric := 0; v_n integer := 0; v_amt numeric; r record;
begin
  if (select auth.uid()) is not null and not private.is_owner() then raise exception 'owner_only'; end if;
  if exists (select 1 from public.rank_distributions d where d.week_start = v_week) then
    return query select d.week_start, d.pool, d.paid, d.members from public.rank_distributions d where d.week_start = v_week; return;
  end if;
  select coalesce((select sum(amount) from public.wallet_entries where kind = 'rankpool'), 0)
       - coalesce((select sum(d.paid) from public.rank_distributions d), 0) into v_bal;
  insert into public.rank_distributions(week_start, pool) values (v_week, greatest(v_bal, 0)) returning id into v_id;
  if v_bal > 0 then
    for r in
      with rk as (
        select p.id member_id, (select x.bonus_pct from public.plan_ranks x where x.pv <= tp.pts order by x.pv desc limit 1) w
        from public.profiles p join private.team_points_all() tp on tp.member_id = p.id
        where p.role <> 'owner' and private.plan_active(p.id)
      )
      select rk.member_id, rk.w, sum(rk.w) over () tot from rk where rk.w > 0
    loop
      v_amt := least(round(v_bal * r.w / r.tot, 2), v_bal - v_paid);
      if v_amt <= 0 then continue; end if;
      insert into public.wallet_entries(sale_id, member_id, kind, level, pct, amount, distribution_id)
      values (null, r.member_id, 'rankbonus', 0, r.w, v_amt, v_id);
      v_paid := v_paid + v_amt; v_n := v_n + 1;
    end loop;
  end if;
  update public.rank_distributions d set paid = v_paid, members = v_n where d.id = v_id;
  return query select d.week_start, d.pool, d.paid, d.members from public.rank_distributions d where d.id = v_id;
end $f$;

create or replace function public.commission_plan() returns jsonb
 language sql stable security definer set search_path to '' as $f$
  select case when (select auth.uid()) is null then jsonb_build_object('buyer', s.buyer_pct, 'tax', s.tax_pct, 'taxBase', s.tax_base, 'def', s.default_commission_pct)
    else jsonb_build_object('company', s.company_pct, 'buyer', s.buyer_pct, 'sponsor', s.buyer_sponsor_pct, 'seller', s.seller_share_pct,
      'first', s.firstline_pct, 'point', s.point_value, 'def', s.default_commission_pct, 'tax', s.tax_pct, 'taxBase', s.tax_base,
      'days', s.activity_days, 'need', s.activity_points,
      'levels', coalesce((select jsonb_agg(l.pct order by l.level) from public.plan_levels l), '[]'::jsonb),
      'ranks', coalesce((select jsonb_agg(jsonb_build_object('n', r.name, 'pv', r.pv, 'p', r.bonus_pct) order by r.pv) from public.plan_ranks r), '[]'::jsonb)) end
  from public.settings s where s.id = 1
$f$;

-- the caller and everyone below them (the owner: everyone): team points, rank and whether the shares from others are flowing
create or replace function public.plan_people() returns table(code text, team_points numeric, own_recent numeric, rank integer, active boolean, until date)
 language sql stable security definer set search_path to '' as $f$
  with recursive t as (select p.id, 0 d from public.profiles p where p.id = (select auth.uid())
    union all select c.id, t.d + 1 from public.profiles c join t on c.sponsor_id = t.id where t.d < 1000),
  s as (select * from public.settings where id = 1), tp as (select * from private.team_points_all())
  select p.code, tp.pts, private.own_points_recent(p.id),
    case when p.role = 'owner' then 0 else (select count(*)::int from public.plan_ranks r where r.pv <= tp.pts) end, private.plan_active(p.id),
    case when p.role = 'owner' then null else greatest((greatest(p.created_at, coalesce(p.active_at, p.created_at), s.activity_from) + make_interval(days => s.activity_days))::date,
      -- the day the newest sales that together reach the needed points leave the window
      (select (z.at + make_interval(days => s.activity_days))::date from (select coalesce(x.decided_at, x.created_at) at,
          sum(x.points) over (order by coalesce(x.decided_at, x.created_at) desc, x.id) run from public.sales x
          where x.status = 'approved' and x.deal = 'sale' and (x.member_id = p.id or x.buyer_id = p.id)) z where z.run >= s.activity_points order by z.at desc limit 1)) end
  from t join public.profiles p on p.id = t.id join tp on tp.member_id = p.id cross join s where p.merged_into is null
$f$;
revoke all on function public.plan_people() from public, anon; grant execute on function public.plan_people() to authenticated;

-- what the company spends: rent, wages, advertising...; only the owner sees or writes it
create table if not exists public.company_expenses (id uuid primary key default gen_random_uuid(), spent_on date not null default current_date,
  category text not null default 'other' check (category in ('rent','salary','ads','office','travel','fees','other')),
  amount numeric not null check (amount > 0 and amount < 100000000), note text not null default '' check (length(note) <= 200), created_at timestamptz not null default now());
alter table public.company_expenses enable row level security;
revoke all on public.company_expenses from anon;
grant select, insert, delete on public.company_expenses to authenticated;
drop policy if exists expenses_owner on public.company_expenses;
create policy expenses_owner on public.company_expenses for all to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));

create or replace function public.commission_box() returns jsonb
 language plpgsql stable security definer set search_path to '' as $f$
declare r jsonb;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  with own as (select id from public.profiles where role = 'owner'), s as (
    select x.id, x.amount, x.commission, x.points, coalesce(least(t.tax_amount, x.commission), 0) tax, coalesce(t.fee_amount, 0) fee,
      coalesce((select l.title from public.listings l where l.id = x.listing_id),
        (select l.title from public.listings l where length(split_part(l.title, ' · ', 1)) >= 4 and starts_with(x.title, split_part(l.title, ' · ', 1)) order by length(l.title) desc limit 1), x.title) proj
    from public.sales x left join public.contract_taxes t on t.sale_id = x.id where x.status = 'approved' and x.deal = 'sale'
  ), w as (
    select e.sale_id, sum(e.amount) filter (where e.kind = 'buyer') buyer,
      sum(e.amount) filter (where e.kind not in ('buyer', 'rankpool') and e.member_id not in (select id from own)) members,
      sum(e.amount) filter (where e.kind not in ('buyer', 'rankpool') and e.member_id in (select id from own)) mine,
      sum(e.amount) filter (where e.kind = 'rankpool') rank
    from public.wallet_entries e where e.sale_id is not null group by 1
  ), p as (
    select s.proj, count(*) n, sum(s.amount) value, sum(s.commission) com, sum(s.tax) tax, sum(s.fee) fee, sum(s.points) pts,
      sum(s.commission - s.tax - coalesce(w.buyer, 0) - coalesce(w.members, 0) - coalesce(w.mine, 0) - coalesce(w.rank, 0)) company,
      coalesce(sum(w.buyer), 0) buyer, coalesce(sum(w.members), 0) members, coalesce(sum(w.mine), 0) mine, coalesce(sum(w.rank), 0) rank
    from s left join w on w.sale_id = s.id group by 1
  )
  select jsonb_build_object('n', coalesce(sum(n), 0), 'com', coalesce(sum(com), 0), 'tax', coalesce(sum(tax), 0), 'fee', coalesce(sum(fee), 0), 'company', coalesce(sum(company), 0), 'buyer', coalesce(sum(buyer), 0),
    'members', coalesce(sum(members), 0), 'mine', coalesce(sum(mine), 0), 'rank', coalesce(sum(rank), 0), 'projects', coalesce(jsonb_agg(to_jsonb(p) order by com desc), '[]'::jsonb),
    'pool', (select coalesce(sum(amount), 0) from public.wallet_entries where kind = 'rankpool') - (select coalesce(sum(paid), 0) from public.rank_distributions),
    'exp', (select coalesce(sum(amount), 0) from public.company_expenses),
    'exp_month', (select coalesce(sum(amount), 0) from public.company_expenses where spent_on >= date_trunc('month', current_date)),
    'pend_n', (select count(*) from public.sales where status = 'pending' and deal = 'sale'),
    'pend', (select coalesce(sum(commission), 0) from public.sales where status = 'pending' and deal = 'sale')) into r from p;
  return r;
end $f$;

-- The four Diamond ranks above Director were added by the migration "diamond_ranks": plan_ranks.shares / legs / leg_rank, settings.diamond_pct (2),
-- private.member_ranks() (a rank can need directors or diamonds in separate branches), a 'diamond' wallet entry on every sale and
-- public.distribute_diamond_pool(), run on the 1st of every month: the box is split by shares and can never pay more than it holds.
-- Ranks: 100 1% | 400 1.5% | 800 2% | 1,200 3% | 1,800 4% | Diamond 5,000 | Double 15,000 | Triple 40,000 | Crown 100,000 (4% + 1/2/3/5 shares).
