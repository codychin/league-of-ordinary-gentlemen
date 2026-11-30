-- Apply only to the explicitly approved launch environment. Staging is a
-- synthetic demo and must not point at or collect addresses in this table.
begin;
create table public.brief_fantasy_waitlist (
 email text primary key check (email=lower(btrim(email)) and length(email) between 3 and 254),
 consented_at timestamptz not null default now(),
 consent_version text not null default 'fantasy-early-access-v1',
 commissioner boolean,
 token_hash text unique check (token_hash ~ '^[[:xdigit:]]{64}$'),
 token_expires_at timestamptz
);
create table public.brief_fantasy_rate_buckets (
 rate_key text primary key check (rate_key ~ '^[[:xdigit:]]{64}$'),
 attempts int not null,
 expires_at timestamptz not null
);
alter table public.brief_fantasy_waitlist enable row level security;
alter table public.brief_fantasy_rate_buckets enable row level security;
revoke all on table public.brief_fantasy_waitlist, public.brief_fantasy_rate_buckets from public, anon, authenticated;
grant select,insert,update on public.brief_fantasy_waitlist to service_role;
grant select,insert,update,delete on public.brief_fantasy_rate_buckets to service_role;

create function public.brief_fantasy_interest(p_rate_key text,p_email text,p_token_hash text,p_commissioner boolean)
returns text language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 delete from public.brief_fantasy_rate_buckets where expires_at < now();
 insert into public.brief_fantasy_rate_buckets as b(rate_key,attempts,expires_at)
 values (p_rate_key,1,date_trunc('hour',now()) + interval '2 hours')
 on conflict(rate_key) do update set attempts=b.attempts+1 where b.attempts<12
 returning attempts into n;
 if n is null then return 'limited'; end if;
 if p_email is not null then
  insert into public.brief_fantasy_waitlist(email,token_hash,token_expires_at)
  values(p_email,p_token_hash,now()+interval '15 minutes')
  on conflict(email) do nothing;
 else
  update public.brief_fantasy_waitlist
    set commissioner=p_commissioner,token_hash=null,token_expires_at=null
    where token_hash=p_token_hash and token_expires_at>now() and p_commissioner is not null;
 end if;
 -- Same shape for duplicate emails and unrecognized tokens; no list enumeration.
 return 'ok';
end;
$$;
revoke all on function public.brief_fantasy_interest(text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.brief_fantasy_interest(text,text,text,boolean) to service_role;
commit;
