-- The lawyer papers (global/ask/*.bin) lie encrypted on the site. Each country has its own key; only the owner can ask for them.
create table if not exists private.lawyer_master (one boolean primary key default true check (one), secret bytea not null default extensions.gen_random_bytes(32));
insert into private.lawyer_master default values on conflict do nothing;
revoke all on private.lawyer_master from public, anon, authenticated;
alter table private.lawyer_master enable row level security;
create or replace function public.lawyer_keys() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return (select jsonb_object_agg(c, encode(substr(extensions.hmac(convert_to(c, 'UTF8'), m.secret, 'sha256'), 1, 16), 'hex'))
    from private.lawyer_master m, unnest(array['IQ','DE','AT','CH','SE','NO','DK','FI','NL','BE','FR','GB','TR','AE','US','CA','AU']) c);
end $$;
revoke all on function public.lawyer_keys() from public, anon;
grant execute on function public.lawyer_keys() to authenticated;
