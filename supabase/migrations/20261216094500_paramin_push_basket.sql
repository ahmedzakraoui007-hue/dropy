create table public.paramin_push (
 token uuid primary key,
 subscription jsonb not null,
 items text not null,
 area text, lang text not null,
 baseline numeric(12,3), due date,
 last_price numeric(12,3), reminded boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.paramin_push enable row level security;
revoke all on public.paramin_push from public,anon,authenticated;
grant select,update,delete on public.paramin_push to service_role;
create index paramin_push_endpoint on public.paramin_push(md5(subscription->>'endpoint'));
create function public.paramin_push_set(p_token uuid,p_sub jsonb,p_items text,p_area text,p_lang text,p_base numeric,p_due date) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if p_token is null then return false; end if;
 if p_sub is null then
   delete from public.paramin_push where token=p_token;
   return true;
 end if;
 if length(p_sub::text)>3000 or coalesce(p_sub->>'endpoint','') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[a-zA-Z0-9_./:=~-]+$'
 or coalesce(p_sub#>>'{keys,p256dh}','') !~ '^[a-zA-Z0-9_-]{87}$'
 or coalesce(p_sub#>>'{keys,auth}','') !~ '^[a-zA-Z0-9_-]{22}$'
 or coalesce(p_lang,'') not in ('fr','ar') or (p_area is not null and p_area not in ('tunis','other'))
 or p_items is null or length(p_items)>1800 or p_items !~ '^[0-9a-fA-F%]+$'
 or (p_base is not null and (p_base<=0 or p_base>10000000))
 or (p_due is not null and p_due>current_date+91) then return false; end if;
 perform pg_advisory_xact_lock(hashtext(p_sub->>'endpoint'));
 if (select count(*) from public.paramin_push where md5(subscription->>'endpoint')=md5(p_sub->>'endpoint'))>=5 then return false; end if;
 insert into public.paramin_push(token,subscription,items,area,lang,baseline,due) values(p_token,p_sub,p_items,p_area,p_lang,p_base,p_due) on conflict do nothing;
 return found;
end $$;
revoke all on function public.paramin_push_set(uuid,jsonb,text,text,text,numeric,date) from public;
grant execute on function public.paramin_push_set(uuid,jsonb,text,text,text,numeric,date) to anon,authenticated;

alter table public.paramin_journey drop constraint paramin_journey_kind_check,
 add constraint paramin_journey_kind_check check(kind in ('visit','search','view','add','basket','click','transfer','failed','compare','expand','shipping','cta_a','cta_b','meta_paid','cart_a','cart_b'));

create function public.paramin_basket_test(days integer) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
 return (
 with sessions as (
 select visit,min(created_at) filter(where kind='cart_a') a,min(created_at) filter(where kind='cart_b') b,
 max(created_at) filter(where kind='transfer') moved,max(created_at) latest
 from public.paramin_journey where created_at>=now()-make_interval(hours=>24*days) group by visit
 ), counts as (
 select case when a is not null then 'A' else 'B' end variant,count(*) seen,count(*) filter(where moved>=coalesce(a,b)) transfers
 from sessions where (a is null)<>(b is null) and latest<now()-interval '30 minutes' group by 1
 ) select coalesce(jsonb_agg(to_jsonb(counts)),'[]'::jsonb) from counts
 );
end $$;
revoke all on function public.paramin_basket_test(integer) from public,anon;
grant execute on function public.paramin_basket_test(integer) to authenticated;
notify pgrst,'reload schema';
