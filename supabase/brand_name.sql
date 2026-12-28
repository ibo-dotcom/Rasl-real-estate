-- The official name is Rasl Real Estate Global (December 2026).
alter table public.sale_contracts alter column party_a set default 'Rasl Real Estate Global';
do $$ declare d text; begin
  select pg_get_functiondef('private.contract_data(uuid)'::regprocedure) into d;
  execute replace(d, '''Rasl Estate Global''', '''Rasl Real Estate Global''');
end $$;
-- signed contracts keep the name they were signed with
update public.sale_contracts set party_a='Rasl Real Estate Global' where party_a='Rasl Estate Global' and status='draft';
