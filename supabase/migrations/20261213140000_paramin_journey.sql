create table public.paramin_journey (
  created_at timestamptz not null default now(),
  visit uuid not null,
  kind text not null check (kind in ('visit','search','view','add','basket','click','transfer','failed')),
  meta boolean not null,
  product text check (product ~ '^[a-f0-9]{8}([a-f0-9]{8})?$'),
  shop text check (shop ~ '^[a-z0-9-]{1,50}$')
);
alter table public.paramin_journey enable row level security;
revoke all on public.paramin_journey from public, anon, authenticated;
create index paramin_journey_time on public.paramin_journey(created_at);
create index paramin_journey_visit on public.paramin_journey(visit,created_at);
create function public.paramin_event(v uuid,k text,m boolean,p text,s text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.paramin_journey where visit=v and created_at>now()-interval '1 minute') >= 60 then return; end if;
  insert into public.paramin_journey(visit,kind,meta,product,shop) values(v,k,m,p,s);
  if random()<0.01 then delete from public.paramin_journey where created_at<now()-interval '31 days'; end if;
end $$;
revoke all on function public.paramin_event from public;
grant execute on function public.paramin_event to anon,authenticated;
create function public.paramin_dashboard(days integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  since timestamptz := now() - make_interval(hours => days * 24);
begin
  if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
  return (
    with events as (select * from public.paramin_journey where created_at>=since),
    visits as (
      select visit,bool_or(meta) as meta,bool_or(kind in ('click','transfer')) as outbound,
        bool_or(kind='add') as added,bool_or(kind='basket') as basket
      from events group by visit
    ), clicks as (
      select product_id,shop,date_trunc('minute',created_at) as minute from public.paramin_clicks where created_at>=since
    ), bursts as (
      select count(*) as n from clicks group by product_id,minute having count(distinct shop)>=5
    )
    select jsonb_build_object(
      'sessions',count(*),'added',count(*) filter(where added),'basket',count(*) filter(where basket),
      'outbound',count(*) filter(where outbound),'meta',count(*) filter(where meta),
      'redirected',count(*) filter(where meta and outbound),
      'searches',(select count(*) from events where kind='search'),
      'transfers',(select count(*) from events where kind='transfer'),
      'failed',(select count(*) from events where kind='failed'),
      'clicks',(select count(*) from clicks),'bursts',(select coalesce(sum(n),0) from bursts),
      'products',(select jsonb_agg(x) from (select product as id,count(distinct visit) as n from events where product is not null and kind='view' group by product order by n desc,product limit 10) x),
      'shops',(select jsonb_agg(x) from (select shop as id,count(*) as n from clicks group by shop order by n desc,shop limit 10) x),
      'top',(select jsonb_agg(x) from (select product_id as id,count(*) as n from clicks group by product_id order by n desc,product_id limit 10) x)
    ) from visits
  );
end $$;
revoke all on function public.paramin_dashboard from public,anon;
grant execute on function public.paramin_dashboard to authenticated;
