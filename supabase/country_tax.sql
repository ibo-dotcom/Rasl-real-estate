-- Tax by the country of the property. Iraq keeps settings.tax_pct; another country needs a rate the owner confirmed. Run after cross_country.sql.
create table if not exists public.country_tax (
  country text primary key check (country ~ '^[A-Z]{2}$' and country <> 'IQ'), tax_pct numeric not null default 0 check (tax_pct between 0 and 100),
  tax_base text not null default 'commission' check (tax_base in ('commission','sale')), ok boolean not null default false, updated_at timestamptz not null default now());
alter table public.country_tax enable row level security;
revoke all on public.country_tax from anon, authenticated;
insert into public.country_tax (country, tax_pct) values ('AE', 5), ('TR', 20), ('US', 0) on conflict do nothing;

alter table public.sales add column if not exists country text not null default 'IQ' check (country ~ '^[A-Z]{2}$');
create or replace function private.sale_country() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  new.country := coalesce((select l.country from public.listings l where l.id = new.listing_id), 'IQ');
  return new;
end $$;
create or replace trigger a1_country before insert on public.sales for each row execute function private.sale_country();

create or replace function private.tax_rule(p_listing uuid, p_country text) returns table (tax_pct numeric, tax_base text, fee_pct numeric, fee_fixed numeric, ok boolean)
language sql stable security definer set search_path to '' as $$
  select coalesce(pt.tax_pct, case when p_country = 'IQ' then s.tax_pct else ct.tax_pct end, 0), coalesce(pt.tax_base, case when p_country = 'IQ' then s.tax_base else ct.tax_base end, 'commission'),
    coalesce(pt.fee_pct, case when p_country = 'IQ' then s.fee_pct end, 0), coalesce(pt.fee_fixed, case when p_country = 'IQ' then s.fee_fixed end, 0),
    p_country = 'IQ' or pt.listing_id is not null or coalesce(ct.ok, false)
  from public.settings s left join public.project_tax pt on pt.listing_id = p_listing left join public.country_tax ct on ct.country = p_country where s.id = 1 $$;
create or replace function private.sale_tax(p_listing uuid, p_amount numeric, p_commission numeric, p_country text) returns numeric
language sql stable security definer set search_path to '' as $$
  select least(round((case when r.tax_base = 'commission' then coalesce(p_commission, 0) else coalesce(p_amount, 0) end) * r.tax_pct / 100, 2), coalesce(p_commission, 0)) from private.tax_rule(p_listing, coalesce(p_country, 'IQ')) r $$;
revoke all on function private.sale_country(), private.tax_rule(uuid, text), private.sale_tax(uuid, numeric, numeric, text) from public, anon, authenticated;

do $mig$
declare d text; f text; a text; b text; x text[];
begin
  foreach x slice 1 in array array[
    array['private.sale_amounts()', 'private.sale_tax(new.listing_id, new.amount, new.commission)', 'private.sale_tax(new.listing_id, new.amount, new.commission, new.country)'],
    array['private.sales_office()', 'private.sale_tax(new.listing_id, new.amount, new.pool)', 'private.sale_tax(new.listing_id, new.amount, new.pool, new.country)'],
    array['private.sale_payout()', 'private.sale_tax(new.listing_id, new.amount, c)', 'private.sale_tax(new.listing_id, new.amount, c, new.country)'],
    array['private.contract_tax_row()', 'select coalesce(pt.tax_pct, s.tax_pct) tax_pct, coalesce(pt.tax_base, s.tax_base) tax_base, coalesce(pt.fee_pct, s.fee_pct) fee_pct, coalesce(pt.fee_fixed, s.fee_fixed) fee_fixed
      into r from public.settings s left join public.project_tax pt on pt.listing_id = new.listing_id where s.id = 1;', 'select * into r from private.tax_rule(new.listing_id, new.country);
    if not r.ok then raise exception ''country_tax_needed %'', new.country; end if;'],
    array['public.recalc_contract_taxes(uuid)', 'select t.id, coalesce(pt.tax_pct, s.tax_pct) tp, coalesce(pt.tax_base, s.tax_base) tb, coalesce(pt.fee_pct, s.fee_pct) fp, coalesce(pt.fee_fixed, s.fee_fixed) ff, t.price, t.commission
    from public.contract_taxes t join public.sales x on x.id = t.sale_id
    cross join public.settings s left join public.project_tax pt on pt.listing_id = x.listing_id
    where s.id = 1 and not t.paid', 'select t.id, q.tax_pct tp, q.tax_base tb, q.fee_pct fp, q.fee_fixed ff, t.price, t.commission
    from public.contract_taxes t join public.sales x on x.id = t.sale_id
    cross join lateral private.tax_rule(x.listing_id, x.country) q
    where not t.paid'],
    array['public.cross_do(uuid,text,uuid)', 'update public.sales set partner_id = v_other, partner_pct = 50 where id = s.id;', 'update public.sales x set partner_id = v_other, partner_pct = 50, country = case when s.listing_id is null then n.to_country else x.country end where x.id = s.id;
    update public.sales x set pool = round((x.commission - private.sale_tax(null, x.amount, x.commission, x.country)) * (100 - coalesce((select company_pct from public.settings where id = 1), 15)) / 100, 2) where x.id = s.id and s.listing_id is null;']
  ] loop
    d := pg_get_functiondef(x[1]::regprocedure);
    if position(x[3] in d) > 0 then continue; end if;
    if (length(d) - length(replace(d, x[2], ''))) / length(x[2]) <> 1 then raise exception 'changed %', x[1]; end if;
    execute replace(d, x[2], x[3]);
  end loop;
end $mig$;

create or replace function public.country_taxes() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return jsonb_build_object('iq', (select jsonb_build_object('pct', tax_pct, 'base', tax_base) from public.settings where id = 1),
    'rows', (select coalesce(jsonb_agg(jsonb_build_object('c', country, 'pct', tax_pct, 'base', tax_base, 'ok', ok) order by country), '[]'::jsonb) from public.country_tax));
end $$;
create or replace function public.country_tax_set(p_country text, p_pct numeric, p_base text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  insert into public.country_tax (country, tax_pct, tax_base, ok) values (upper(p_country), p_pct, p_base, true)
  on conflict (country) do update set tax_pct = excluded.tax_pct, tax_base = excluded.tax_base, ok = true, updated_at = now();
end $$;
revoke all on function public.country_taxes(), public.country_tax_set(text, numeric, text) from public, anon;
grant execute on function public.country_taxes(), public.country_tax_set(text, numeric, text) to authenticated;
