-- Joining at once, without a confirmation e-mail (edge function `join`).
-- A gate against false accounts: how many tries one internet address, and the whole site, may make in ten minutes.
create table if not exists public.join_tries (id bigint generated always as identity primary key, ip text not null, kind text not null, at timestamptz not null default now());
create index if not exists join_tries_ix on public.join_tries (kind, at);
alter table public.join_tries enable row level security;
revoke all on public.join_tries from anon, authenticated;

create or replace function public.join_gate(p_ip text, p_kind text) returns boolean
language plpgsql security definer set search_path to '' as $$
declare mine int; everyone int; lim int := case p_kind when 'signup' then 60 else 20 end; k text := coalesce(p_kind, '');
begin
  if k not in ('signup', 'recover') then return false; end if;
  perform pg_advisory_xact_lock(4821302);
  delete from public.join_tries where at < now() - interval '1 day';
  select count(*) filter (where ip = p_ip), count(*) into mine, everyone from public.join_tries where kind = k and at > now() - interval '10 minutes';
  if mine >= lim or everyone >= 600 then return false; end if;
  insert into public.join_tries (ip, kind) values (p_ip, k);
  return true;
end $$;
revoke all on function public.join_gate(text, text) from public, anon, authenticated;
grant execute on function public.join_gate(text, text) to service_role;
