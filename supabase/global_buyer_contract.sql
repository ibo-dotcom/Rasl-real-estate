-- Rasl Estate Global (Supabase project wmdegnafpgzhnpplnxqo)
-- Buyer identity on every sale, and an online sales contract the buyer signs through a private link.
-- Applied as migration "buyer_identity_and_online_contract".

-- ---------- helpers ----------
create or replace function private.mask_tail(p text)
returns text language sql immutable set search_path = '' as $$
  select case when coalesce(p, '') = '' then '' when length(p) <= 4 then p
              else repeat('•', least(length(p) - 4, 6)) || right(p, 4) end
$$;

-- ---------- buyer identity per sale ----------
-- Private: only the member who recorded the sale and the company owner can read it.
-- Photos live in the private "kyc" bucket, in the folder of the person who uploaded them.
create table if not exists public.sale_buyers (
  sale_id     uuid primary key references public.sales(id) on delete cascade,
  member_id   uuid not null references public.profiles(id),
  source      text not null default 'form' check (source in ('form', 'kyc')),
  full_name   text not null default '' check (char_length(full_name) <= 120),
  phone       text not null default '' check (char_length(phone) <= 30),
  doc_type    text not null default 'national_id' check (doc_type in ('national_id', 'passport')),
  doc_number  text not null default '' check (char_length(doc_number) <= 40),
  birth_date  date,
  address     text not null default '' check (char_length(address) <= 200),
  front_path  text not null default '' check (char_length(front_path) <= 300),
  back_path   text not null default '' check (char_length(back_path) <= 300),
  face_path   text not null default '' check (char_length(face_path) <= 300),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.sale_buyers enable row level security;
drop policy if exists sb_read on public.sale_buyers;
create policy sb_read on public.sale_buyers for select to authenticated
  using (member_id = (select auth.uid()) or (select private.is_owner()));
-- writes go through public.sale_buyer_save() only
create index if not exists sale_buyers_member on public.sale_buyers(member_id);
drop trigger if exists aa_frozen on public.sale_buyers;
create trigger aa_frozen before insert or update or delete on public.sale_buyers for each row execute function private.frozen_guard();
drop trigger if exists zz_audit on public.sale_buyers;
create trigger zz_audit after insert or update or delete on public.sale_buyers for each row execute function private.audit_row();

-- The buyer's identity for a sale: what the seller entered, otherwise the buyer member's own identity file.
create or replace function private.sale_buyer_identity(p_sale uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s record; b record; k record; p record; pname text;
begin
  select id, buyer_id, coalesce(buyer_code, '') as buyer_code into s from public.sales where id = p_sale;
  if not found then return null; end if;
  select full_name, last_name, phone into p from public.profiles where id = s.buyer_id;
  pname := trim(coalesce(p.full_name, '') || ' ' || coalesce(p.last_name, ''));
  select * into b from public.sale_buyers where sale_id = p_sale;
  if found and b.source = 'form' and b.full_name <> '' then
    return jsonb_build_object('source', 'form', 'name', b.full_name, 'phone', b.phone, 'doc_type', b.doc_type,
      'doc_number', b.doc_number, 'birth_date', b.birth_date, 'address', b.address,
      'front', b.front_path, 'back', b.back_path, 'face', b.face_path, 'code', s.buyer_code, 'member_name', pname);
  end if;
  select * into k from public.kyc where member_id = s.buyer_id;
  if found then
    return jsonb_build_object('source', 'kyc', 'kyc_status', k.status, 'name', coalesce(nullif(k.legal_name, ''), pname),
      'phone', coalesce(p.phone, ''), 'doc_type', k.doc_type, 'doc_number', k.doc_number, 'birth_date', k.birth_date,
      'address', trim(both ' ,' from coalesce(k.city, '') || ', ' || coalesce(k.address, '')),
      'front', coalesce(k.front_path, ''), 'back', coalesce(k.back_path, ''), 'face', coalesce(k.selfie_path, ''),
      'code', s.buyer_code, 'member_name', pname);
  end if;
  return jsonb_build_object('source', 'none', 'name', pname, 'phone', '', 'doc_type', '', 'doc_number', '',
    'birth_date', null, 'address', '', 'front', '', 'back', '', 'face', '', 'code', s.buyer_code, 'member_name', pname);
end $$;

-- What the caller may see: the owner sees everything; the seller sees what they entered;
-- details from a buyer's own identity file stay with the owner (the seller gets the name and the last 4 digits).
create or replace function private.buyer_for_caller(p_sale uuid, p_seller uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare j jsonb := private.sale_buyer_identity(p_sale);
begin
  if j is null then return null; end if;
  if (select private.is_owner()) then return j; end if;
  if j->>'source' = 'form' and p_seller = (select auth.uid()) then return j; end if;
  return jsonb_build_object('source', j->>'source', 'kyc_status', j->>'kyc_status', 'name', j->>'name',
    'doc_type', j->>'doc_type', 'doc_number', private.mask_tail(j->>'doc_number'), 'phone', '', 'birth_date', null,
    'address', '', 'front', '', 'back', '', 'face', '', 'code', j->>'code', 'member_name', j->>'member_name', 'masked', true);
end $$;

-- Save the buyer's identity for a sale (seller until the contract is signed; the owner at any time).
-- A null argument keeps what is stored; photo paths must be in the caller's own folder.
create or replace function public.sale_buyer_save(p_sale uuid, p_name text, p_phone text, p_doc_type text, p_doc_number text,
  p_birth date default null, p_address text default null, p_front text default null, p_back text default null, p_face text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); s record; own boolean := private.is_owner(); dir text;
begin
  if uid is null then raise exception 'not allowed'; end if;
  select id, member_id into s from public.sales where id = p_sale;
  if not found then raise exception 'not_found'; end if;
  if not (own or s.member_id = uid) then raise exception 'not allowed'; end if;
  if not own and exists (select 1 from public.sale_contracts c where c.sale_id = p_sale and c.status = 'signed') then raise exception 'contract_signed'; end if;
  if length(trim(coalesce(p_name, ''))) < 3 then raise exception 'buyer_name_required'; end if;
  if length(trim(coalesce(p_doc_number, ''))) < 3 then raise exception 'buyer_doc_required'; end if;
  if coalesce(p_doc_type, 'national_id') not in ('national_id', 'passport') then raise exception 'bad_doc_type'; end if;
  dir := uid::text || '/';
  if (p_front <> '' and p_front not like dir || '%') or (p_back <> '' and p_back not like dir || '%') or (p_face <> '' and p_face not like dir || '%') then
    raise exception 'bad_path';
  end if;
  insert into public.sale_buyers as b (sale_id, member_id, source, full_name, phone, doc_type, doc_number, birth_date, address, front_path, back_path, face_path)
  values (p_sale, uid, 'form', left(trim(p_name), 120), left(trim(coalesce(p_phone, '')), 30), coalesce(p_doc_type, 'national_id'),
          left(upper(trim(p_doc_number)), 40), p_birth, left(trim(coalesce(p_address, '')), 200),
          coalesce(p_front, ''), coalesce(p_back, ''), coalesce(p_face, ''))
  on conflict (sale_id) do update set
    source = 'form', full_name = excluded.full_name, phone = excluded.phone, doc_type = excluded.doc_type,
    doc_number = excluded.doc_number, birth_date = coalesce(p_birth, b.birth_date),
    address = case when p_address is null then b.address else excluded.address end,
    front_path = coalesce(p_front, b.front_path), back_path = coalesce(p_back, b.back_path), face_path = coalesce(p_face, b.face_path),
    updated_at = now();
  update public.contract_taxes set buyer_name = left(trim(p_name), 120) where sale_id = p_sale;
end $$;

-- Use the buyer member's own identity file (no typing needed when the buyer has sent one).
create or replace function public.sale_buyer_use_kyc(p_sale uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); s record;
begin
  select id, member_id, buyer_id into s from public.sales where id = p_sale;
  if not found then raise exception 'not_found'; end if;
  if not (private.is_owner() or s.member_id = uid) then raise exception 'not allowed'; end if;
  if not exists (select 1 from public.kyc where member_id = s.buyer_id) then raise exception 'buyer_has_no_identity'; end if;
  insert into public.sale_buyers(sale_id, member_id, source) values (p_sale, uid, 'kyc')
  on conflict (sale_id) do nothing;
  update public.contract_taxes set buyer_name = left(private.sale_buyer_identity(p_sale)->>'name', 120)
   where sale_id = p_sale and coalesce(buyer_name, '') = '';
end $$;

-- Look up a buyer member by code before recording a sale: name and whether they have sent their identity.
create or replace function public.buyer_lookup(p_code text)
returns table(code text, name text, kyc_status text, doc_type text, doc_tail text, legal_name text)
language sql stable security definer set search_path = '' as $$
  with q as (select upper(regexp_replace(coalesce(p_code, ''), '\s+', '', 'g')) c)
  select p.code, trim(coalesce(p.full_name, '') || ' ' || coalesce(p.last_name, '')),
         coalesce(k.status, 'none'), coalesce(k.doc_type, ''), case when k.doc_number is null then '' else right(k.doc_number, 4) end,
         case when k.status = 'approved' then coalesce(k.legal_name, '') else '' end
  from q, public.profiles p left join public.kyc k on k.member_id = p.id
  where (select auth.uid()) is not null and q.c <> ''
    and (upper(p.code) = q.c
      or regexp_replace(upper(p.code), '^([A-Z]+)-?0*([0-9]+)$', '\1-\2') = regexp_replace(q.c, '^([A-Z]+)-?0*([0-9]+)$', '\1-\2'))
  order by (upper(p.code) = q.c) desc
  limit 1
$$;

-- ---------- online contract ----------
create table if not exists public.sale_contracts (
  sale_id           uuid primary key references public.sales(id) on delete cascade,
  contract_no       text not null default '' check (char_length(contract_no) <= 60),
  party_a           text not null default 'Rasl Estate Global' check (char_length(party_a) <= 160),
  place             text not null default '' check (char_length(place) <= 120),
  pay_terms         text not null default '' check (char_length(pay_terms) <= 3000),
  extra_terms       text not null default '' check (char_length(extra_terms) <= 6000),
  token             uuid not null default gen_random_uuid() unique,
  status            text not null default 'draft' check (status in ('draft', 'signed')),
  snapshot          jsonb,
  content_hash      text not null default '',
  buyer_sig         text not null default '',
  buyer_signed_name text not null default '',
  buyer_signed_at   timestamptz,
  buyer_ip          text not null default '',
  buyer_ua          text not null default '',
  company_sig       text not null default '',
  company_signer    text not null default '',
  company_signed_at timestamptz,
  created_by        uuid default auth.uid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.sale_contracts enable row level security;
-- no table policies: everything goes through the functions below

create or replace function private.contract_data(p_sale uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s record; l record; sp record; c record; b jsonb;
begin
  select * into s from public.sales where id = p_sale;
  if not found then return null; end if;
  select title, place, plot into l from public.listings where id = s.listing_id;
  select full_name, last_name, code, phone into sp from public.profiles where id = s.member_id;
  select * into c from public.sale_contracts where sale_id = p_sale;
  b := private.sale_buyer_identity(p_sale);
  return jsonb_build_object(
    'kind', coalesce(s.deal, 'sale'),
    'contract_no', coalesce(c.contract_no, ''), 'party_a', coalesce(c.party_a, 'Rasl Estate Global'),
    'place', coalesce(c.place, ''), 'pay_terms', coalesce(c.pay_terms, ''), 'extra_terms', coalesce(c.extra_terms, ''),
    'title', s.title, 'project', coalesce(l.title, ''), 'location', coalesce(l.place, ''), 'plot', coalesce(l.plot, ''), 'unit', coalesce(s.unit, ''),
    'amount', s.amount, 'paid', coalesce(s.deposit, 0), 'pay_way', coalesce(s.pay_way, ''), 'pay_method', coalesce(s.pay_method, ''), 'pay_ref', coalesce(s.pay_ref, ''),
    'sale_date', (s.created_at at time zone 'Asia/Baghdad')::date,
    'seller', jsonb_build_object('name', trim(coalesce(sp.full_name, '') || ' ' || coalesce(sp.last_name, '')), 'code', coalesce(sp.code, ''), 'phone', coalesce(sp.phone, '')),
    'buyer', jsonb_build_object('name', coalesce(b->>'name', ''), 'phone', coalesce(b->>'phone', ''), 'doc_type', coalesce(b->>'doc_type', ''),
      'doc_number', coalesce(b->>'doc_number', ''), 'birth_date', b->>'birth_date', 'address', coalesce(b->>'address', ''), 'code', coalesce(b->>'code', '')));
end $$;

create or replace function private.contract_mask(d jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_set(jsonb_set(d, '{buyer,doc_number}', to_jsonb(private.mask_tail(d#>>'{buyer,doc_number}'))),
                   '{buyer,phone}', to_jsonb(private.mask_tail(d#>>'{buyer,phone}')))
$$;

-- Owner or the seller: the contract with everything needed to fill it in, print it and send the signing link.
create or replace function public.contract_get(p_sale uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s record; c record; own boolean := private.is_owner(); d jsonb; b jsonb;
begin
  select id, member_id, status into s from public.sales where id = p_sale;
  if not found then raise exception 'not_found'; end if;
  if not (own or s.member_id = (select auth.uid())) then raise exception 'not allowed'; end if;
  insert into public.sale_contracts(sale_id, contract_no)
  values (p_sale, coalesce((select nullif(t.contract_no, '') from public.contract_taxes t where t.sale_id = p_sale),
                           'RE-' || to_char(now(), 'YYYY') || '-' || upper(left(replace(p_sale::text, '-', ''), 6))))
  on conflict (sale_id) do nothing;
  select * into c from public.sale_contracts where sale_id = p_sale;
  d := coalesce(c.snapshot, private.contract_data(p_sale));
  b := private.buyer_for_caller(p_sale, s.member_id);
  if coalesce((b->>'masked')::boolean, false) then d := private.contract_mask(d); end if;
  return jsonb_build_object('data', d, 'status', c.status, 'token', c.token, 'hash', c.content_hash, 'sale_status', s.status,
    'owner', own, 'buyer_source', b->>'source', 'kyc_status', b->>'kyc_status',
    'photos', jsonb_build_object('front', coalesce(b->>'front', ''), 'back', coalesce(b->>'back', ''), 'face', coalesce(b->>'face', '')),
    'buyer_sig', c.buyer_sig, 'buyer_signed_name', c.buyer_signed_name, 'buyer_signed_at', c.buyer_signed_at,
    'company_sig', c.company_sig, 'company_signer', c.company_signer, 'company_signed_at', c.company_signed_at);
end $$;

create or replace function public.contract_save(p_sale uuid, p_contract_no text, p_party_a text, p_place text, p_pay_terms text, p_extra_terms text)
returns void language plpgsql security definer set search_path = '' as $$
declare s record; c record;
begin
  select id, member_id into s from public.sales where id = p_sale;
  if not found then raise exception 'not_found'; end if;
  if not (private.is_owner() or s.member_id = (select auth.uid())) then raise exception 'not allowed'; end if;
  select status into c from public.sale_contracts where sale_id = p_sale;
  if not found then raise exception 'not_found'; end if;
  if c.status = 'signed' then raise exception 'contract_signed'; end if;
  update public.sale_contracts set
    contract_no = left(trim(coalesce(p_contract_no, contract_no)), 60), party_a = left(trim(coalesce(nullif(trim(p_party_a), ''), party_a)), 160),
    place = left(trim(coalesce(p_place, place)), 120), pay_terms = left(coalesce(p_pay_terms, pay_terms), 3000),
    extra_terms = left(coalesce(p_extra_terms, extra_terms), 6000), updated_at = now()
  where sale_id = p_sale;
  if coalesce(trim(p_contract_no), '') <> '' then
    update public.contract_taxes set contract_no = left(trim(p_contract_no), 60) where sale_id = p_sale;
  end if;
end $$;

-- The buyer, through the private link: the contract with the ID and phone numbers shortened to their last 4 digits.
create or replace function public.contract_public(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare c record; d jsonb;
begin
  select * into c from public.sale_contracts where token = p_token;
  if not found then raise exception 'not_found'; end if;
  d := private.contract_mask(coalesce(c.snapshot, private.contract_data(c.sale_id)));
  return jsonb_build_object('data', d, 'status', c.status, 'hash', c.content_hash,
    'buyer_sig', c.buyer_sig, 'buyer_signed_name', c.buyer_signed_name, 'buyer_signed_at', c.buyer_signed_at,
    'company_sig', c.company_sig, 'company_signer', c.company_signer, 'company_signed_at', c.company_signed_at);
end $$;

-- The buyer signs: typed full name, drawn signature, consent. The signed text is frozen and fingerprinted (SHA-256).
create or replace function public.contract_sign(p_token uuid, p_name text, p_sig text, p_agree boolean, p_ua text default '')
returns text language plpgsql security definer set search_path = '' as $$
declare c record; d jsonb; ip text := '';
begin
  select * into c from public.sale_contracts where token = p_token for update;
  if not found then raise exception 'not_found'; end if;
  if c.status = 'signed' then raise exception 'already_signed'; end if;
  if not coalesce(p_agree, false) then raise exception 'agree_required'; end if;
  if length(trim(coalesce(p_name, ''))) < 3 then raise exception 'name_required'; end if;
  if coalesce(p_sig, '') !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or length(p_sig) < 300 or length(p_sig) > 400000 then
    raise exception 'signature_required';
  end if;
  d := private.contract_data(c.sale_id);
  if coalesce(d#>>'{buyer,name}', '') = '' or coalesce(d#>>'{buyer,doc_number}', '') = '' then raise exception 'buyer_missing'; end if;
  begin
    ip := trim(split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1));
  exception when others then ip := '';
  end;
  update public.sale_contracts set status = 'signed', snapshot = d,
    content_hash = encode(extensions.digest(convert_to(d::text, 'UTF8'), 'sha256'), 'hex'),
    buyer_sig = p_sig, buyer_signed_name = left(trim(p_name), 120), buyer_signed_at = now(),
    buyer_ip = left(coalesce(ip, ''), 64), buyer_ua = left(coalesce(p_ua, ''), 300), updated_at = now()
  where sale_id = c.sale_id;
  return (select content_hash from public.sale_contracts where sale_id = c.sale_id);
end $$;

-- The company countersigns after the buyer (owner only).
create or replace function public.contract_company_sign(p_sale uuid, p_signer text, p_sig text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_owner() then raise exception 'not allowed'; end if;
  if length(trim(coalesce(p_signer, ''))) < 3 then raise exception 'name_required'; end if;
  if coalesce(p_sig, '') !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or length(p_sig) < 300 or length(p_sig) > 400000 then
    raise exception 'signature_required';
  end if;
  update public.sale_contracts set company_sig = p_sig, company_signer = left(trim(p_signer), 120), company_signed_at = now(), updated_at = now()
  where sale_id = p_sale and status = 'signed';
  if not found then raise exception 'buyer_not_signed'; end if;
end $$;

-- Undo the signatures (owner only, e.g. a mistake in the contract). Kept in the audit log.
create or replace function public.contract_reset(p_sale uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare c record;
begin
  if not private.is_owner() then raise exception 'not allowed'; end if;
  select sale_id, status, content_hash, buyer_signed_name, buyer_signed_at, buyer_ip, company_signer, company_signed_at, snapshot
    into c from public.sale_contracts where sale_id = p_sale for update;
  if not found then raise exception 'not_found'; end if;
  insert into public.audit_log(actor, tbl, op, row_id, old, new)
  values ((select auth.uid()), 'sale_contracts', 'RESET', p_sale::text, to_jsonb(c), null);
  update public.sale_contracts set status = 'draft', snapshot = null, content_hash = '', buyer_sig = '', buyer_signed_name = '',
    buyer_signed_at = null, buyer_ip = '', buyer_ua = '', company_sig = '', company_signer = '', company_signed_at = null,
    token = gen_random_uuid(), updated_at = now()
  where sale_id = p_sale;
end $$;

-- Buyer and contract state for sale rows on the Sales and Accounts pages.
create or replace function public.sale_buyer_list(p_ids uuid[])
returns table(sale_id uuid, buyer jsonb, contract_status text, has_form boolean, mine boolean)
language sql stable security definer set search_path = '' as $$
  select s.id, private.buyer_for_caller(s.id, s.member_id), coalesce(c.status, ''),
         exists (select 1 from public.sale_buyers b where b.sale_id = s.id and (b.source = 'kyc' or b.full_name <> '')),
         (s.member_id = (select auth.uid()))
  from public.sales s left join public.sale_contracts c on c.sale_id = s.id
  where s.id = any (p_ids[1:300])
    and ((select private.is_owner()) or s.member_id = (select auth.uid()) or private.can_tax(s.listing_id))
$$;

-- ---------- the government-tax contract record gets the buyer's name by itself ----------
create or replace function private.contract_tax_row()
returns trigger language plpgsql security definer set search_path = '' as $function$
declare r record; base numeric;
begin
  if new.status = 'approved' and new.deal = 'sale' then
    select coalesce(pt.tax_pct, s.tax_pct) tax_pct, coalesce(pt.tax_base, s.tax_base) tax_base, coalesce(pt.fee_pct, s.fee_pct) fee_pct, coalesce(pt.fee_fixed, s.fee_fixed) fee_fixed
      into r from public.settings s left join public.project_tax pt on pt.listing_id = new.listing_id where s.id = 1;
    base := case when r.tax_base = 'commission' then coalesce(new.commission,0) else coalesce(new.amount,0) end;
    insert into public.contract_taxes(sale_id, signed_on, price, commission, tax_base, tax_pct, tax_amount, fee_amount, buyer_name, contract_no)
    values (new.id, coalesce(new.decided_at, now())::date, coalesce(new.amount,0), coalesce(new.commission,0), r.tax_base, r.tax_pct,
            round(base * r.tax_pct / 100, 2), round(coalesce(new.amount,0) * r.fee_pct / 100 + r.fee_fixed, 2),
            left(coalesce(private.sale_buyer_identity(new.id)->>'name', ''), 120),
            coalesce((select left(c.contract_no, 60) from public.sale_contracts c where c.sale_id = new.id), ''))
    on conflict (sale_id) do nothing;
  end if;
  return null;
end $function$;

-- ---------- access ----------
revoke all on function private.mask_tail(text), private.sale_buyer_identity(uuid), private.buyer_for_caller(uuid, uuid),
  private.contract_data(uuid), private.contract_mask(jsonb) from public, anon, authenticated;
revoke all on function public.sale_buyer_save(uuid, text, text, text, text, date, text, text, text, text), public.sale_buyer_use_kyc(uuid),
  public.buyer_lookup(text), public.contract_get(uuid), public.contract_save(uuid, text, text, text, text, text),
  public.contract_company_sign(uuid, text, text), public.contract_reset(uuid), public.sale_buyer_list(uuid[]),
  public.contract_public(uuid), public.contract_sign(uuid, text, text, boolean, text) from public, anon;
grant execute on function public.sale_buyer_save(uuid, text, text, text, text, date, text, text, text, text), public.sale_buyer_use_kyc(uuid),
  public.buyer_lookup(text), public.contract_get(uuid), public.contract_save(uuid, text, text, text, text, text),
  public.contract_company_sign(uuid, text, text), public.contract_reset(uuid), public.sale_buyer_list(uuid[]) to authenticated;
grant execute on function public.contract_public(uuid), public.contract_sign(uuid, text, text, boolean, text) to anon, authenticated;
revoke all on table public.sale_contracts from anon, authenticated;
revoke insert, update, delete on table public.sale_buyers from anon, authenticated;
revoke all on table public.sale_buyers from anon;

-- existing contract records with no buyer name get the buyer member's name
update public.contract_taxes t set buyer_name = left(private.sale_buyer_identity(t.sale_id)->>'name', 120)
 where coalesce(t.buyer_name, '') = '' and coalesce(private.sale_buyer_identity(t.sale_id)->>'name', '') <> '';

-- Migration "contract_get_signing_record": contract_get also returns buyer_ip / buyer_ua, to the owner only.
-- (same body as contract_get above, plus:)
--   'buyer_ip', case when own then c.buyer_ip else '' end, 'buyer_ua', case when own then c.buyer_ua else '' end,
