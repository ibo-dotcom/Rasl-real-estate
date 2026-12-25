-- The owner's private place. Everything is decided here, in the database, never in the page.
-- Open only for the owner, only with the changing 6-digit code (Supabase Auth TOTP), for 10 minutes at a time.
-- One extra person at a time can be let in to one item until a set moment; after it the database answers nothing.

create or replace function private.is_real_owner() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce((select private.is_owner()), false) $$;

-- the authenticator that was tied to the vault, and the last time it was locked by hand
create table if not exists public.vault_state (
  owner_id uuid primary key references public.profiles(id) on delete cascade,
  factor_id uuid not null, pinned_at timestamptz not null default now(), locked_at timestamptz not null default '-infinity');
alter table public.vault_state enable row level security;
revoke all on public.vault_state from anon, authenticated;

-- seconds since epoch of the last code typed in this session, 0 without one
create or replace function private.totp_at() returns numeric
language sql stable set search_path = '' as $$
  select case when (select auth.jwt()) ->> 'aal' = 'aal2' then coalesce((
    select max((m ->> 'timestamp')::numeric) from jsonb_array_elements(
      case when jsonb_typeof((select auth.jwt()) -> 'amr') = 'array' then (select auth.jwt()) -> 'amr' else '[]'::jsonb end) m
    where m ->> 'method' = 'totp'), 0) else 0 end $$;

-- a second or a replaced authenticator closes the vault: it can only be set up again from the database itself
create or replace function private.vault_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_real_owner()
    and private.totp_at() > extract(epoch from now()) - 600
    and exists (select 1 from public.vault_state s where s.owner_id = (select auth.uid())
      and private.totp_at() > extract(epoch from s.locked_at)
      and (select array_agg(f.id) from auth.mfa_factors f where f.user_id = s.owner_id and f.status = 'verified') = array[s.factor_id]) $$;

create table if not exists public.private_items (
  id uuid primary key default gen_random_uuid(), title text not null check (length(title) between 1 and 200),
  body text not null default '' check (length(body) <= 60000), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.private_grants (
  id uuid primary key default gen_random_uuid(), item_id uuid not null references public.private_items(id) on delete cascade,
  member_id uuid not null references public.profiles(id) on delete cascade, starts_at timestamptz not null default now(),
  ends_at timestamptz not null, revoked_at timestamptz,
  check (ends_at > starts_at and ends_at <= starts_at + interval '31 days'));
create index if not exists private_grants_member on public.private_grants (member_id, ends_at);
create index if not exists private_grants_item on public.private_grants (item_id);
create table if not exists public.private_log (
  id bigint generated always as identity primary key, at timestamptz not null default now(),
  who uuid, what text not null, item text not null default '', detail text not null default '');
alter table public.private_items enable row level security;
alter table public.private_grants enable row level security;
alter table public.private_log enable row level security;
revoke all on public.private_items, public.private_grants, public.private_log from anon, authenticated;
grant select, insert, update, delete on public.private_items to authenticated;
grant select on public.private_grants, public.private_log to authenticated;
drop policy if exists vault_items on public.private_items;
create policy vault_items on public.private_items for all to authenticated
  using ((select private.vault_open())) with check ((select private.vault_open()));
drop policy if exists vault_grants on public.private_grants;
create policy vault_grants on public.private_grants for select to authenticated using ((select private.vault_open()));
drop policy if exists vault_log on public.private_log;
create policy vault_log on public.private_log for select to authenticated using ((select private.vault_open()));

-- the notebook that already exists asks for the code too
drop policy if exists owner_notes_code on public.owner_notes;
create policy owner_notes_code on public.owner_notes as restrictive for all to authenticated
  using ((select private.vault_open())) with check ((select private.vault_open()));

-- off (no authenticator yet) | locked | open | broken (the authenticator was changed) ; until = when it closes by itself
create or replace function public.vault_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_real_owner() then return jsonb_build_object('state', 'none'); end if;
  if not exists (select 1 from public.vault_state where owner_id = auth.uid()) then return jsonb_build_object('state', 'off'); end if;
  if private.vault_open() then return jsonb_build_object('state', 'open', 'until', to_timestamp(private.totp_at() + 600), 'now', now()); end if;
  if (select array_agg(f.id) from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
     is distinct from (select array[factor_id] from public.vault_state where owner_id = auth.uid()) then return jsonb_build_object('state', 'broken'); end if;
  return jsonb_build_object('state', 'locked');
end $$;

-- first time only: ties the one verified authenticator to the vault. It never replaces one.
create or replace function public.vault_pin() returns void
language plpgsql security definer set search_path = '' as $$
declare f uuid[];
begin
  if not private.is_real_owner() or private.totp_at() < extract(epoch from now()) - 600 then raise exception 'not allowed'; end if;
  select array_agg(id) into f from auth.mfa_factors where user_id = auth.uid() and status = 'verified';
  if coalesce(array_length(f, 1), 0) <> 1 then raise exception 'one_authenticator_only'; end if;
  insert into public.vault_state (owner_id, factor_id) values (auth.uid(), f[1]) on conflict (owner_id) do nothing;
  insert into public.private_log (who, what) values (auth.uid(), 'setup');
end $$;

create or replace function public.vault_lock() returns void
language sql security definer set search_path = '' as $$
  update public.vault_state set locked_at = now() where owner_id = (select auth.uid()) $$;

create or replace function public.vault_grant(p_item uuid, p_code text, p_minutes int) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare m record; t text; e timestamptz;
begin
  if not private.vault_open() then raise exception 'vault_locked'; end if;
  if p_minutes is null or p_minutes < 1 or p_minutes > 44640 then raise exception 'bad_time'; end if;
  select id, code into m from public.profiles where upper(code) = upper(trim(p_code));
  if m.id is null or m.id = auth.uid() then raise exception 'no_member'; end if;
  select title into t from public.private_items where id = p_item;
  if t is null then raise exception 'no_item'; end if;
  update public.private_grants set revoked_at = now() where item_id = p_item and member_id = m.id and revoked_at is null and ends_at > now();
  e := now() + make_interval(mins => p_minutes);
  insert into public.private_grants (item_id, member_id, ends_at) values (p_item, m.id, e);
  insert into public.private_log (who, what, item, detail) values (auth.uid(), 'grant', t, m.code || ' · ' || p_minutes || ' min');
  return e;
end $$;

create or replace function public.vault_revoke(p_grant uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.vault_open() then raise exception 'vault_locked'; end if;
  update public.private_grants set revoked_at = now() where id = p_grant and revoked_at is null;
  insert into public.private_log (who, what, detail) values (auth.uid(), 'revoke', p_grant::text);
end $$;

create or replace function public.vault_grants() returns table (id uuid, item_id uuid, code text, name text, ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select g.id, g.item_id, p.code, concat_ws(' ', p.full_name, p.last_name), g.ends_at
  from public.private_grants g join public.profiles p on p.id = g.member_id
  where private.vault_open() and g.revoked_at is null and g.ends_at > now() order by g.ends_at $$;

-- the invited person: titles that are open for them right now, and one item, written in the log each time it is read
create or replace function public.vault_shared() returns table (item_id uuid, title text, ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.title, max(g.ends_at) from public.private_grants g join public.private_items i on i.id = g.item_id
  where g.member_id = (select auth.uid()) and g.revoked_at is null and now() >= g.starts_at and now() < g.ends_at group by i.id, i.title $$;
create or replace function public.vault_read(p_item uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e timestamptz; r record;
begin
  select max(ends_at) into e from public.private_grants where item_id = p_item and member_id = auth.uid()
    and revoked_at is null and now() >= starts_at and now() < ends_at;
  if e is null then raise exception 'time_over'; end if;
  select title, body into r from public.private_items where id = p_item;
  insert into public.private_log (who, what, item) values (auth.uid(), 'read', r.title);
  return jsonb_build_object('title', r.title, 'body', r.body, 'ends_at', e, 'now', now());
end $$;

revoke all on function public.vault_status(), public.vault_pin(), public.vault_lock(), public.vault_grant(uuid, text, int), public.vault_revoke(uuid),
  public.vault_grants(), public.vault_shared(), public.vault_read(uuid) from public, anon;
grant execute on function public.vault_status(), public.vault_pin(), public.vault_lock(), public.vault_grant(uuid, text, int), public.vault_revoke(uuid),
  public.vault_grants(), public.vault_shared(), public.vault_read(uuid) to authenticated;
revoke all on function private.totp_at(), private.vault_open(), private.is_real_owner() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.totp_at(), private.vault_open(), private.is_real_owner() to authenticated;
