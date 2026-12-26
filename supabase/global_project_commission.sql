-- A team sale of a Rasl project pays that project's own commission (cmPct on the project), else the default.
-- The sale's title starts with the project's name.
create or replace function private.sale_amounts()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_pct numeric; v_default numeric; v_company numeric; v_b uuid;
begin
  select default_commission_pct, company_pct into v_default, v_company from public.settings where id = 1;
  select commission_pct into v_pct from public.listings where id = new.listing_id;
  if v_pct is null and new.listing_id is null then
    select (data->>'cmPct')::numeric into v_pct from public.rasl_docs
     where col = 'projects' and jsonb_typeof(data->'cmPct') = 'number' and (data->>'cmPct')::numeric > 0
       and coalesce(data->>'name', '') <> '' and starts_with(new.title, data->>'name')
     order by length(data->>'name') desc limit 1;
    if v_pct is null then
      -- Manhattan and Beverly Hills live in the app's code, not in rasl_docs: take the percent from their listing
      select commission_pct into v_pct from public.listings
       where commission_pct is not null and length(split_part(title, ' · ', 1)) >= 6
         and site_url like '%/rasl/#%' and starts_with(new.title, split_part(title, ' · ', 1))
       order by length(title) desc limit 1;
    end if;
  end if;
  new.buyer_code := upper(regexp_replace(coalesce(new.buyer_code, ''), '\s+', '', 'g'));
  if new.buyer_id is null then
    if new.buyer_code = '' then raise exception 'buyer_code_required'; end if;
    select id, code into v_b, new.buyer_code from public.profiles where upper(code) = new.buyer_code;
    if v_b is null then
      -- accept codes typed without leading zeros or dash, e.g. RASL-2 / RASL2 -> RASL-02
      select p.id, p.code into v_b, new.buyer_code from public.profiles p
       where regexp_replace(upper(p.code), '^([A-Z]+)-?0*([0-9]+)$', '\1-\2')
           = regexp_replace(new.buyer_code, '^([A-Z]+)-?0*([0-9]+)$', '\1-\2')
       limit 1;
    end if;
    if v_b is null then raise exception 'buyer_code_bad'; end if;
    new.buyer_id := v_b;
  end if;
  new.commission := round(new.amount * coalesce(v_pct, v_default, 0) / 100, 2);
  new.pool := round(new.commission * (100 - coalesce(v_company, 15)) / 100, 2);
  return new;
end $function$;
