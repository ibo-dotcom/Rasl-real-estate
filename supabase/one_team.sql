-- One team for Rasl and Global: one person, one code (IBO-nn). Old codes keep working. Nothing is deleted from sign-in.
select set_config('rasl.sys','1',true), set_config('rasl.syncing','1',true);

create table private.team_merge_backup(at timestamptz default now(), what text, data jsonb);
insert into private.team_merge_backup(what,data) select 'profiles', jsonb_agg(to_jsonb(p)) from public.profiles p;
insert into private.team_merge_backup(what,data) select 'rasl_docs', jsonb_agg(to_jsonb(d)) from public.rasl_docs d where col in ('refs','added','contacts','members');
insert into private.team_merge_backup(what,data) select 'sales', jsonb_agg(jsonb_build_object('id',id,'member_id',member_id,'buyer_id',buyer_id,'buyer_code',buyer_code)) from public.sales;

create table public.code_aliases(code text primary key, member_id uuid not null references public.profiles(id) on delete cascade);
alter table public.code_aliases enable row level security;
revoke all on public.code_aliases from anon, authenticated;
alter table public.profiles add column merged_into uuid references public.profiles(id);

create function private.real_code(p text) returns text language sql stable security definer set search_path to '' as $f$
  with q as (select upper(regexp_replace(coalesce(p,''),'\s+','','g')) c)
  select coalesce(
    (select x.code from public.profiles x, q where x.code = q.c),
    (select x.code from public.code_aliases a join public.profiles x on x.id = a.member_id, q where a.code = q.c),
    (select x.code from public.profiles x, q where x.merged_into is null and q.c ~ '^[A-Z]+-?[0-9]+$'
       and regexp_replace(x.code,'^([A-Z]+)-?0*([0-9]+)$','\1-\2') = regexp_replace(q.c,'^([A-Z]+)-?0*([0-9]+)$','\1-\2') limit 1),
    (select x.code from public.code_aliases a join public.profiles x on x.id = a.member_id, q where q.c ~ '^[A-Z]+-?[0-9]+$'
       and regexp_replace(a.code,'^([A-Z]+)-?0*([0-9]+)$','\1-\2') = regexp_replace(q.c,'^([A-Z]+)-?0*([0-9]+)$','\1-\2') limit 1),
    (select c from q)) $f$;

create function private.next_ibo() returns text language sql stable security definer set search_path to '' as $f$
  select 'IBO-' || case when n < 10 then '0' else '' end || n from (
    select coalesce(max(substring(c from '^IBO-([0-9]{1,6})$')::int),0)+1 n from (
      select code c from public.profiles union all select code from public.code_aliases
      union all select data->>'code' from public.rasl_docs where col='refs'
      union all select e->>'code' from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) e where d.col='added') x) y $f$;

-- the nearest person above a code who has an account (members written down by a sponsor may not have one yet)
create function private.sponsor_uid(p text) returns uuid language plpgsql stable security definer set search_path to '' as $f$
declare c text := private.real_code(p); u uuid; i int := 0;
begin
  while c is not null and c <> '' and i < 50 loop
    select id into u from public.profiles where code = c and merged_into is null;
    if u is not null then return u; end if;
    select private.real_code(e->>'sponsor') into c from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) e where d.col='added' and e->>'code' = c limit 1;
    i := i + 1;
  end loop;
  return (select id from public.profiles where role='owner' limit 1);
end $f$;

-- (the one-time merge of the existing people ran here; the lists as they were are in private.team_merge_backup)

-- ---- codes: old ones keep working everywhere ----
do $p$
declare r record; d text; n text;
begin
  for r in select * from (values
    ('public.check_code','code = upper(trim(p_code))','code = private.real_code(p_code)'),
    ('public.check_code_v2','p.code = upper(trim(p_code))','p.code = private.real_code(p_code)'),
    ('public.check_code_v3','p.code = upper(trim(p_code))','p.code = private.real_code(p_code)'),
    ('public.member_card','upper(code) = upper(btrim(p_code))','code = private.real_code(p_code)'),
    ('public.vault_grant','upper(code) = upper(trim(p_code))','code = private.real_code(p_code)'),
    ('public.buyer_lookup','select upper(regexp_replace(coalesce(p_code, ''''), ''\s+'', '''', ''g'')) c','select private.real_code(p_code) c'),
    ('private.sale_amounts','upper(regexp_replace(coalesce(new.buyer_code, ''''), ''\s+'', '''', ''g''))','private.real_code(new.buyer_code)'),
    ('private.handle_new_user','where code = v_code;','where code = private.real_code(v_code) and merged_into is null;'),
    ('private.handle_new_user','if v_sponsor_role = ''owner'' then
        v_new := ''RASL-'' || case when v_n < 10 then ''0'' || v_n::text else v_n::text end;
      else
        v_new := v_sponsor_code || ''-'' || v_n::text;
      end if;','v_new := private.next_ibo();')) v(f,a,b) loop
    d := pg_get_functiondef(r.f::regproc); n := replace(d, r.a, r.b);
    if n = d then raise exception 'not found in %: %', r.f, r.a; end if;
    execute n;
  end loop;
end $p$;

-- ---- keep the two lists the same from now on ----
create function private.refs_guard() returns trigger language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); c text; me record; ph text;
begin
  if new.col <> 'refs' or u is null or private.is_sys() or public.rasl_is_admin() then return new; end if;
  select p.code, s.code sp into me from public.profiles p left join public.profiles s on s.id=p.sponsor_id where p.id::text=new.id and p.merged_into is null;
  if me.code is not null then new.data := new.data || jsonb_build_object('code',me.code,'sponsor',me.sp); return new; end if;
  if tg_op='UPDATE' then new.data := new.data || jsonb_build_object('code',old.data->'code','sponsor',old.data->'sponsor') || case when old.data ? 'second' then '{"second":1}'::jsonb else '{}'::jsonb end; return new; end if;
  if exists(select 1 from public.rasl_docs where col='refs' and id=new.id) then return new; end if;
  c := upper(coalesce(new.data->>'code',''));
  select public.rasl_norm_phone(raw_user_meta_data->>'phone') into ph from auth.users where id=u;
  if c !~ '^IBO-[0-9]{2,6}$' or exists(select 1 from public.profiles where code=c) or exists(select 1 from public.code_aliases where code=c)
     or exists(select 1 from public.rasl_docs where col='refs' and data->>'code'=c)
     or (exists(select 1 from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) e where d.col='added' and e->>'code'=c)
         and not exists(select 1 from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) e where d.col='contacts' and e->>'code'=c
           and ph in (public.rasl_norm_phone(e->>'phone'),public.rasl_norm_phone(e->>'wa'))))
  then new.data := new.data || jsonb_build_object('code',private.next_ibo()); end if;
  return new;
end $f$;
create trigger refs_guard before insert or update on public.rasl_docs for each row execute function private.refs_guard();

create function private.refs_sync() returns trigger language plpgsql security definer set search_path to '' as $f$
declare v uuid; sp uuid; lim int; c text;
begin
  if new.col <> 'refs' or coalesce(current_setting('rasl.syncing',true),'')='1' or new.data ? 'second' then return null; end if;
  if new.id !~ '^[0-9a-f-]{36}$' or not exists(select 1 from auth.users where id=new.id::uuid) then return null; end if;
  v := new.id::uuid; c := new.data->>'code';
  perform set_config('rasl.syncing','1',true); 
  if exists(select 1 from public.profiles where id=v) then
    if tg_op='UPDATE' and public.rasl_is_admin() and (new.data->>'name' is distinct from old.data->>'name' or new.data->>'sponsor' is distinct from old.data->>'sponsor') then
      perform set_config('rasl.sys','1',true);
      sp := private.sponsor_uid(new.data->>'sponsor');
      update public.profiles set full_name=case when new.data->>'name' is distinct from old.data->>'name' then left(new.data->>'name',120) else full_name end,
        last_name=case when new.data->>'name' is distinct from old.data->>'name' then '' else last_name end,
        sponsor_id=case when role='owner' or sp=id then sponsor_id else sp end where id=v;
      perform set_config('rasl.sys','',true);
    end if;
  elsif not exists(select 1 from public.rasl_admins where uid=v) and not exists(select 1 from public.profiles where code=c) and c is not null then
    sp := private.sponsor_uid(new.data->>'sponsor');
    lim := private.direct_limit_for(sp);
    if lim > 0 and (select count(*) from public.profiles where sponsor_id=sp) >= lim then raise exception 'sponsor_full'; end if;
    insert into public.profiles(id,full_name,phone,city,code,sponsor_id,role,active,active_at)
      values (v,left(coalesce(new.data->>'name',''),120),left(coalesce(new.data->'card'->>'phone',''),40),left(coalesce(new.data->'card'->>'city',''),80),c,sp,'member',true,now());
    -- people who already joined with this person's code move under them
    perform set_config('rasl.sys','1',true);
    update public.profiles p set sponsor_id=v from public.rasl_docs d where d.col='refs' and d.id=p.id::text and d.data->>'sponsor'=c and p.id<>v and p.role<>'owner';
    perform set_config('rasl.sys','',true);
  end if;
  perform set_config('rasl.syncing','',true);
  return null;
end $f$;
create trigger refs_sync after insert or update on public.rasl_docs for each row execute function private.refs_sync();

create function private.profiles_to_refs() returns trigger language plpgsql security definer set search_path to '' as $f$
declare j jsonb; was text := coalesce(current_setting('rasl.sys',true),'');
begin
  if coalesce(current_setting('rasl.syncing',true),'')='1' or new.merged_into is not null then return null; end if;
  j := jsonb_build_object('code',new.code,'name',btrim(new.full_name||' '||new.last_name),'sponsor',(select code from public.profiles where id=new.sponsor_id));
  perform set_config('rasl.syncing','1',true), set_config('rasl.sys','1',true);
  insert into public.rasl_docs(col,id,data) values('refs',new.id::text,j||jsonb_build_object('ts',(extract(epoch from new.created_at)*1000)::bigint))
    on conflict (col,id) do update set data=(public.rasl_docs.data||j)-'second', updated_at=now();
  perform set_config('rasl.syncing','',true), set_config('rasl.sys',was,true);
  return null;
end $f$;
create trigger yy_team_sync after insert or update of code,full_name,last_name,sponsor_id on public.profiles for each row execute function private.profiles_to_refs();

-- the team list with the people who are written down but have not joined yet (their id starts with 00000000)
create function public.team_stats_v3() returns table(id uuid, sponsor_id uuid, code text, full_name text, last_name text, avatar_url text, phone text, city text, country text, joined timestamptz, lvl integer, sales_count integer, sales_amount numeric, points numeric, team_points numeric, team_amount numeric, members integer, rank_name text, rank_pct numeric, earnings numeric, pending integer, paid numeric)
 language sql stable security definer set search_path to '' as $f$
  with recursive t as (select * from public.team_stats_v2()),
  a as (select e, ('00000000'||substr(md5(e->>'code'),9))::uuid i from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) e
     where d.col='added' and not exists(select 1 from public.profiles p where p.code=e->>'code') and not exists(select 1 from public.code_aliases c where c.code=e->>'code')),
  o as (select a.e, a.i, t.id s, t.lvl+1 l from a join t on t.code=a.e->>'sponsor'
        union all select a.e, a.i, o.i, o.l+1 from a join o on a.e->>'sponsor'=o.e->>'code' where o.l<1000)
  select * from t union all
  select o.i,o.s,o.e->>'code',o.e->>'name','','',coalesce(c.e->>'phone',''),coalesce(c.e->>'city',''),'',to_timestamp(coalesce((o.e->>'ts')::bigint,0)/1000.0),o.l,0,0,0,0,0,0,'',0,0,0,0
  from o left join lateral (select x e from public.rasl_docs d, jsonb_array_elements(coalesce(d.data->'list','[]')) x where d.col='contacts' and x->>'code'=o.e->>'code' limit 1) c on true
$f$;
revoke all on function public.team_stats_v3() from public, anon; grant execute on function public.team_stats_v3() to authenticated;
revoke all on function private.real_code(text), private.next_ibo(), private.sponsor_uid(text), private.refs_guard(), private.refs_sync(), private.profiles_to_refs() from public, anon, authenticated;
select set_config('rasl.sys','',true), set_config('rasl.syncing','',true);

-- migration my_main_login: public.my_main_login() tells a person's second sign-in which account holds their wallet
-- (code, name and a shortened e-mail or phone; only about the caller).
