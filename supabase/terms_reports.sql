-- Terms of use: who accepted which version, when, in which language. Written only by the functions below, never changed or deleted by anyone in the app.
create table if not exists public.terms_accepts (
  member_id uuid not null references public.profiles(id) on delete cascade, version text not null, lang text not null default 'ku', how text not null default 'app', accepted_at timestamptz not null default now(),
  primary key (member_id, version));
alter table public.terms_accepts enable row level security;
revoke all on public.terms_accepts from anon, authenticated;
create or replace function private.terms_version() returns text language sql immutable set search_path to '' as $f$ select '2026-12-27' $f$;
create or replace function public.my_terms() returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('version', private.terms_version(), 'owner', p.role = 'owner', 'ok', p.role = 'owner' or a.member_id is not null, 'at', a.accepted_at)
  from public.profiles p left join public.terms_accepts a on a.member_id = p.id and a.version = private.terms_version() where p.id = (select auth.uid()) $f$;
create or replace function public.accept_terms(p_version text, p_lang text) returns timestamptz language plpgsql security definer set search_path to '' as $f$
declare t timestamptz;
begin
  if p_version is distinct from private.terms_version() then raise exception 'old_version'; end if;
  if not exists (select 1 from public.profiles where id = (select auth.uid())) then raise exception 'login'; end if;
  insert into public.terms_accepts(member_id, version, lang) values ((select auth.uid()), p_version, case when p_lang in ('ku', 'ar', 'en', 'tr') then p_lang else 'ku' end) on conflict do nothing;
  select accepted_at into t from public.terms_accepts where member_id = (select auth.uid()) and version = p_version; return t;
end $f$;
-- the acceptance ticked on the registration form is written together with the new account
create or replace function private.terms_at_signup() returns trigger language plpgsql security definer set search_path to '' as $f$
declare m jsonb;
begin
  select raw_user_meta_data into m from auth.users where id = new.id;
  if m->>'terms' = private.terms_version() then
    insert into public.terms_accepts(member_id, version, lang, how) values (new.id, m->>'terms', case when m->>'lang' in ('ku', 'ar', 'en', 'tr') then m->>'lang' else 'ku' end, 'signup') on conflict do nothing;
  end if;
  return null;
end $f$;
drop trigger if exists terms_at_signup on public.profiles;
create trigger terms_at_signup after insert on public.profiles for each row execute function private.terms_at_signup();

-- Reports about a property: anybody can send one, only the owner of the app reads and decides them.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(), listing_id uuid references public.listings(id) on delete set null, item_id uuid references public.office_items(id) on delete set null,
  title text not null default '', office text not null default '', reason text not null check (reason in ('fraud', 'notowner', 'wrong', 'sold', 'illegal', 'other')), note text not null default '',
  member_id uuid references public.profiles(id) on delete set null, name text not null default '', phone text not null default '',
  status text not null default 'open' check (status in ('open', 'hidden', 'closed')), decision text not null default '', created_at timestamptz not null default now(), decided_at timestamptz);
create index if not exists reports_open on public.reports(status, created_at desc);
create index if not exists reports_listing on public.reports(listing_id);
create index if not exists reports_item on public.reports(item_id);
create index if not exists reports_member on public.reports(member_id);
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
create or replace function public.report_add(p_kind text, p_id uuid, p_reason text, p_note text, p_name text, p_phone text) returns void language plpgsql security definer set search_path to '' as $f$
declare uid uuid := (select auth.uid()); r public.reports; ph text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
begin
  if p_kind = 'listing' then
    select l.id, l.title into r.listing_id, r.title from public.listings l where l.id = p_id and l.active;
    select i.id, o.name into r.item_id, r.office from public.office_items i join public.offices o on o.id = i.office_id where i.listing_id = r.listing_id;
  elsif p_kind = 'item' then
    select i.id, i.listing_id, i.title, o.name into r.item_id, r.listing_id, r.title, r.office from public.office_items i join public.offices o on o.id = i.office_id left join public.listings l on l.id = i.listing_id
     where i.id = p_id and (coalesce(l.active, false) or (i.shared and private.office_of(uid) is not null));
  end if;
  if r.title is null then raise exception 'not_found'; end if;
  if p_reason is null or p_reason not in ('fraud', 'notowner', 'wrong', 'sold', 'illegal', 'other') then raise exception 'reason_required'; end if;
  if p_reason = 'other' and length(btrim(coalesce(p_note, ''))) < 5 then raise exception 'note_required'; end if;
  if uid is not null then
    select trim(p.full_name || ' ' || coalesce(p.last_name, '')), coalesce(p.phone, '') into r.name, r.phone from public.profiles p where p.id = uid;
  end if;
  if r.name is null then
    uid := null; if length(ph) < 7 then raise exception 'phone_required'; end if;
    r.name := left(btrim(coalesce(p_name, '')), 80); r.phone := left(ph, 20);
  end if;
  perform pg_advisory_xact_lock(4821377);
  if exists (select 1 from public.reports x where x.status = 'open' and x.phone = r.phone and x.member_id is not distinct from uid and (x.item_id = r.item_id or x.listing_id = r.listing_id)) then raise exception 'already'; end if;
  if (select count(*) from public.reports x where x.created_at > now() - interval '1 day' and x.phone = r.phone and x.member_id is not distinct from uid) >= 10
    or (uid is null and (select count(*) from public.reports x where x.created_at > now() - interval '1 hour' and x.member_id is null) >= 40) then raise exception 'too_many'; end if;
  insert into public.reports(listing_id, item_id, title, office, reason, note, member_id, name, phone) values (r.listing_id, r.item_id, r.title, coalesce(r.office, ''), p_reason, left(btrim(coalesce(p_note, '')), 1000), uid, r.name, r.phone);
end $f$;
create or replace function public.reports_desk() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return jsonb_build_object('open', (select count(*) from public.reports where status = 'open'),
    'accepted', (select count(*) from public.terms_accepts where version = private.terms_version()),
    'missing', (select coalesce(jsonb_agg(jsonb_build_object('name', trim(p.full_name || ' ' || coalesce(p.last_name, '')), 'code', p.code) order by p.code), '[]') from public.profiles p where p.role <> 'owner' and p.merged_into is null and not exists (select 1 from public.terms_accepts a where a.member_id = p.id and a.version = private.terms_version())),
    'signed', (select coalesce(jsonb_agg(jsonb_build_object('name', trim(p.full_name || ' ' || coalesce(p.last_name, '')), 'code', p.code, 'at', a.accepted_at, 'lang', a.lang) order by a.accepted_at desc), '[]') from public.terms_accepts a join public.profiles p on p.id = a.member_id where a.version = private.terms_version()),
    'rows', (select coalesce(jsonb_agg(to_jsonb(x) order by (x.status = 'open') desc, x.created_at desc), '[]') from (select r.*, p.code, l.active from public.reports r left join public.profiles p on p.id = r.member_id left join public.listings l on l.id = r.listing_id order by (r.status = 'open') desc, r.created_at desc limit 60) x));
end $f$;
-- take the property down everywhere, or close the report and leave the property as it is
create or replace function public.report_decide(p_id uuid, p_hide boolean, p_note text) returns void language plpgsql security definer set search_path to '' as $f$
declare r public.reports; oid uuid;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  select * into r from public.reports where id = p_id and status = 'open' for update; if r.id is null then raise exception 'not_pending'; end if;
  if p_hide then
    if r.item_id is not null then
      update public.office_items set shared = false, pub = case when pub in ('pending', 'ok') then 'rejected' else pub end, pub_note = left(coalesce(nullif(btrim(p_note), ''), 'Rasl: report'), 300) where id = r.item_id returning office_id into oid;
      perform private.office_sync(oid);
    end if;
    if r.listing_id is not null then update public.listings set active = false where id = r.listing_id and active; end if;
    update public.reports set status = 'hidden', decision = left(coalesce(p_note, ''), 300), decided_at = now() where status = 'open' and (id = r.id or item_id = r.item_id or listing_id = r.listing_id);
  else update public.reports set status = 'closed', decision = left(coalesce(p_note, ''), 300), decided_at = now() where id = r.id; end if;
end $f$;
revoke all on function private.terms_version(), private.terms_at_signup(), public.my_terms(), public.accept_terms(text, text), public.report_add(text, uuid, text, text, text, text), public.reports_desk(), public.report_decide(uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.my_terms(), public.accept_terms(text, text), public.reports_desk(), public.report_decide(uuid, boolean, text) to authenticated;
grant execute on function public.report_add(text, uuid, text, text, text, text) to anon, authenticated;

-- an account that a person opens alone is refused without the ticked terms; one opened by a sponsor (contact_email) is asked at the first login
create or replace function private.terms_at_signup() returns trigger language plpgsql security definer set search_path to '' as $f$
declare m jsonb; c timestamptz;
begin
  select raw_user_meta_data, created_at into m, c from auth.users where id = new.id;
  if m->>'terms' = private.terms_version() then
    insert into public.terms_accepts(member_id, version, lang, how) values (new.id, m->>'terms', case when m->>'lang' in ('ku', 'ar', 'en', 'tr') then m->>'lang' else 'ku' end, 'signup') on conflict do nothing;
  elsif new.role <> 'owner' and c > now() - interval '1 minute' and m->>'contact_email' is null then raise exception 'terms_required'; end if;
  return null;
end $f$;
