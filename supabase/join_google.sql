-- "Continue with Google": which Google account opens which member account (edge function `join`, action google).
create table if not exists public.join_google (sub text primary key, uid uuid not null unique references auth.users(id) on delete cascade, at timestamptz not null default now());
alter table public.join_google enable row level security;
revoke all on public.join_google from anon, authenticated;
