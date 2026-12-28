-- Sign in with Face ID / fingerprint (passkeys). Only the edge function "passkey" reads and writes these tables.
create table if not exists public.passkeys (
  id text primary key, uid uuid not null references auth.users(id) on delete cascade,
  public_key text not null, counter bigint not null default 0, transports text[],
  created_at timestamptz not null default now(), last_used_at timestamptz);
create index if not exists passkeys_uid on public.passkeys(uid);
create table if not exists public.passkey_challenges (
  id uuid primary key default gen_random_uuid(), challenge text not null, kind text not null check (kind in ('reg', 'auth')),
  uid uuid references auth.users(id) on delete cascade, ip text, at timestamptz not null default now());
create index if not exists passkey_challenges_at on public.passkey_challenges(at);
alter table public.passkeys enable row level security;
alter table public.passkey_challenges enable row level security;
revoke all on public.passkeys, public.passkey_challenges from anon, authenticated;
grant select, insert, update, delete on public.passkeys, public.passkey_challenges to service_role;
-- a new challenge, valid for 5 minutes and once; at most 40 in 10 minutes from one place
create or replace function public.passkey_challenge(p_challenge text, p_kind text, p_uid uuid, p_ip text) returns uuid language plpgsql security definer set search_path to '' as $$
declare r uuid;
begin
  delete from public.passkey_challenges where at < now() - interval '10 minutes';
  if (select count(*) from public.passkey_challenges where ip = p_ip) >= 40 or (select count(*) from public.passkey_challenges) >= 3000 then return null; end if;
  insert into public.passkey_challenges (challenge, kind, uid, ip) values (p_challenge, p_kind, p_uid, p_ip) returning id into r;
  return r;
end $$;
-- used challenges stay as empty rows for the count, so they cannot be used twice
create or replace function public.passkey_take(p_id uuid, p_kind text, p_uid uuid) returns text language sql security definer set search_path to '' as $$
  with c as (select id, challenge from public.passkey_challenges where id = p_id and kind = p_kind and uid is not distinct from p_uid and challenge <> '' and at > now() - interval '5 minutes' for update)
  update public.passkey_challenges q set challenge = '' from c where q.id = c.id returning c.challenge $$;
revoke all on function public.passkey_challenge(text, text, uuid, text), public.passkey_take(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.passkey_challenge(text, text, uuid, text), public.passkey_take(uuid, text, uuid) to service_role;
