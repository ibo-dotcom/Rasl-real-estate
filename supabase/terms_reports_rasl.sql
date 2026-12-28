-- The projects app (rasl/): its accounts may have no profile, and a project can be reported too.
create or replace function private.terms_at_signup() returns trigger language plpgsql security definer set search_path to '' as $f$
declare m jsonb; c timestamptz;
begin
  select raw_user_meta_data, created_at into m, c from auth.users where id = new.id;
  if m->>'terms' = private.terms_version() then
    insert into public.terms_accepts(member_id, version, lang, how) values (new.id, m->>'terms', case when m->>'lang' in ('ku', 'ar', 'en', 'tr', 'de', 'fa', 'fr', 'nl', 'sv', 'nb', 'da', 'fi', 'es', 'it', 'pt', 'ru', 'zh', 'hi', 'ur') then m->>'lang' else 'ku' end, 'signup') on conflict do nothing;
  -- an account of the projects app (app = rasl) is asked right after its first login, before it can join a team
  elsif new.role <> 'owner' and c > now() - interval '1 minute' and m->>'contact_email' is null and coalesce(m->>'app', '') <> 'rasl' then raise exception 'terms_required'; end if;
  return null;
end $f$;
alter table public.terms_accepts drop constraint terms_accepts_member_id_fkey, add constraint terms_accepts_member_id_fkey foreign key (member_id) references auth.users(id) on delete cascade;
alter table public.reports drop constraint reports_member_id_fkey, add constraint reports_member_id_fkey foreign key (member_id) references auth.users(id) on delete set null;
alter table public.reports add column if not exists project_id text;
create index if not exists reports_project on public.reports(project_id);
-- name, phone and code of any account, with or without a profile
create or replace function private.person(p_uid uuid) returns table(name text, phone text, code text) language sql stable security definer set search_path to '' as $f$
  select coalesce(nullif(trim(p.full_name || ' ' || coalesce(p.last_name, '')), ''), d.data->>'name', ''), coalesce(nullif(p.phone, ''), d.data->>'phone', u.raw_user_meta_data->>'phone', ''), coalesce(p.code, d.data->>'code')
  from auth.users u left join public.profiles p on p.id = u.id
  left join lateral (select x.data from public.rasl_docs x where x.col in ('members', 'refs') and x.id = u.id::text order by x.col limit 1) d on true where u.id = p_uid $f$;
create or replace function public.my_terms() returns jsonb language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('version', private.terms_version(), 'owner', coalesce(p.role = 'owner', false), 'at', a.accepted_at,
    'ok', coalesce(p.role = 'owner', false) or a.member_id is not null or exists (select 1 from public.rasl_admins r where r.uid = u.id) or exists (select 1 from public.project_devs d where d.uid = u.id))
  from auth.users u left join public.profiles p on p.id = u.id left join public.terms_accepts a on a.member_id = u.id and a.version = private.terms_version() where u.id = (select auth.uid()) $f$;
create or replace function public.accept_terms(p_version text, p_lang text) returns timestamptz language plpgsql security definer set search_path to '' as $f$
declare t timestamptz; me uuid := (select auth.uid());
begin
  if p_version is distinct from private.terms_version() then raise exception 'old_version'; end if;
  if me is null or not exists (select 1 from auth.users where id = me) then raise exception 'login'; end if;
  insert into public.terms_accepts(member_id, version, lang) values (me, p_version, case when p_lang in ('ku', 'ar', 'en', 'tr', 'de', 'fa', 'fr', 'nl', 'sv', 'nb', 'da', 'fi', 'es', 'it', 'pt', 'ru', 'zh', 'hi', 'ur') then p_lang else 'ku' end) on conflict do nothing;
  select accepted_at into t from public.terms_accepts where member_id = me and version = p_version; return t;
end $f$;
drop function public.report_add(text, uuid, text, text, text, text);
create or replace function public.report_add(p_kind text, p_id text, p_reason text, p_note text, p_name text, p_phone text) returns void language plpgsql security definer set search_path to '' as $f$
declare uid uuid := (select auth.uid()); r public.reports; ph text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g'); k uuid;
begin
  if p_kind in ('listing', 'item') and p_id ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then k := p_id::uuid; end if;
  if p_kind = 'listing' then
    select l.id, l.title into r.listing_id, r.title from public.listings l where l.id = k and l.active;
    select i.id, o.name into r.item_id, r.office from public.office_items i join public.offices o on o.id = i.office_id where i.listing_id = r.listing_id;
  elsif p_kind = 'item' then
    select i.id, i.listing_id, i.title, o.name into r.item_id, r.listing_id, r.title, r.office from public.office_items i join public.offices o on o.id = i.office_id left join public.listings l on l.id = i.listing_id
     where i.id = k and (coalesce(l.active, false) or (i.shared and private.office_of(uid) is not null));
  elsif p_kind = 'project' then
    select d.id, left(coalesce(nullif(d.data->>'name', ''), d.id), 160) into r.project_id, r.title from public.rasl_docs d where d.col = 'projects' and d.id = p_id;
    -- these two are written in the page itself
    if r.project_id is null and p_id in ('manhattan', 'mxbeverly01') then r.project_id := p_id; r.title := case p_id when 'manhattan' then 'Manhattan Towers' else 'Beverly Hills' end; end if;
  end if;
  if r.title is null then raise exception 'not_found'; end if;
  if p_reason is null or p_reason not in ('fraud', 'notowner', 'wrong', 'sold', 'illegal', 'other') then raise exception 'reason_required'; end if;
  if p_reason = 'other' and length(btrim(coalesce(p_note, ''))) < 5 then raise exception 'note_required'; end if;
  if uid is not null then select x.name, x.phone into r.name, r.phone from private.person(uid) x; end if;
  if r.name is null then
    uid := null; if length(ph) < 7 then raise exception 'phone_required'; end if;
    r.name := left(btrim(coalesce(p_name, '')), 80); r.phone := left(ph, 20);
  end if;
  perform pg_advisory_xact_lock(4821377);
  if exists (select 1 from public.reports x where x.status = 'open' and x.phone = r.phone and x.member_id is not distinct from uid and (x.item_id = r.item_id or x.listing_id = r.listing_id or x.project_id = r.project_id)) then raise exception 'already'; end if;
  if (select count(*) from public.reports x where x.created_at > now() - interval '1 day' and x.phone = r.phone and x.member_id is not distinct from uid) >= 10
    or (uid is null and (select count(*) from public.reports x where x.created_at > now() - interval '1 hour' and x.member_id is null) >= 40) then raise exception 'too_many'; end if;
  insert into public.reports(listing_id, item_id, project_id, title, office, reason, note, member_id, name, phone) values (r.listing_id, r.item_id, r.project_id, r.title, coalesce(r.office, ''), p_reason, left(btrim(coalesce(p_note, '')), 1000), uid, r.name, r.phone);
end $f$;
create or replace function public.reports_desk() returns jsonb language plpgsql stable security definer set search_path to '' as $f$
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  return jsonb_build_object('open', (select count(*) from public.reports where status = 'open'),
    'accepted', (select count(*) from public.terms_accepts where version = private.terms_version()),
    'missing', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(nullif(x.name, ''), x.phone), 'code', coalesce(x.code, 'Rasl')) order by x.code), '[]') from auth.users u left join public.profiles p on p.id = u.id cross join lateral private.person(u.id) x
      where coalesce(p.role, '') <> 'owner' and p.merged_into is null and (p.id is not null or u.raw_user_meta_data->>'app' = 'rasl')
        and not exists (select 1 from public.rasl_admins r where r.uid = u.id) and not exists (select 1 from public.project_devs d where d.uid = u.id)
        and not exists (select 1 from public.terms_accepts a where a.member_id = u.id and a.version = private.terms_version())),
    'signed', (select coalesce(jsonb_agg(jsonb_build_object('name', coalesce(nullif(x.name, ''), x.phone), 'code', coalesce(x.code, 'Rasl'), 'at', a.accepted_at, 'lang', a.lang) order by a.accepted_at desc), '[]') from public.terms_accepts a cross join lateral private.person(a.member_id) x where a.version = private.terms_version()),
    'rows', (select coalesce(jsonb_agg(to_jsonb(x) order by (x.status = 'open') desc, x.created_at desc), '[]') from (select r.*, (select y.code from private.person(r.member_id) y) code, l.active from public.reports r left join public.listings l on l.id = r.listing_id order by (r.status = 'open') desc, r.created_at desc limit 60) x));
end $f$;
-- a project is never taken down from a report: the owner corrects it in the projects app and closes the report
create or replace function public.report_decide(p_id uuid, p_hide boolean, p_note text) returns void language plpgsql security definer set search_path to '' as $f$
declare r public.reports; oid uuid;
begin
  if not coalesce(private.is_owner(), false) then raise exception 'owner_only'; end if;
  select * into r from public.reports where id = p_id and status = 'open' for update; if r.id is null then raise exception 'not_pending'; end if;
  if p_hide and r.project_id is not null then raise exception 'project'; end if;
  if p_hide then
    if r.item_id is not null then
      update public.office_items set shared = false, pub = case when pub in ('pending', 'ok') then 'rejected' else pub end, pub_note = left(coalesce(nullif(btrim(p_note), ''), 'Rasl: report'), 300) where id = r.item_id returning office_id into oid;
      perform private.office_sync(oid);
    end if;
    if r.listing_id is not null then update public.listings set active = false where id = r.listing_id and active; end if;
    update public.reports set status = 'hidden', decision = left(coalesce(p_note, ''), 300), decided_at = now() where status = 'open' and (id = r.id or item_id = r.item_id or listing_id = r.listing_id);
  else update public.reports set status = 'closed', decision = left(coalesce(p_note, ''), 300), decided_at = now() where id = r.id; end if;
end $f$;
revoke all on function private.person(uuid), public.report_add(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.report_add(text, text, text, text, text, text) to anon, authenticated;
