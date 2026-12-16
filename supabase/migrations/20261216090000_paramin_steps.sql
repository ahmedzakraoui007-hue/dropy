create function public.paramin_steps(days integer) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
 return (
 with visits as (
   select visit, max(created_at) as last_event,
    min(created_at) filter(where kind='search') as search,
    min(created_at) filter(where kind='view') as product,
    min(created_at) filter(where kind='compare') as comparison,
    min(created_at) filter(where kind='add') as added,
    min(created_at) filter(where kind='basket') as basket,
    max(created_at) filter(where kind in ('click','transfer')) as outgoing
   from public.paramin_journey where created_at>=now()-make_interval(hours=>24*days) group by visit
 ), steps as (
   select name,count(*) as reached,count(*) filter(where outgoing>=started) as exits
   from visits cross join lateral (values ('search',search),('view',product),('compare',comparison),('add',added),('basket',basket)) s(name,started)
   where started is not null and last_event<now()-interval '30 minutes' group by name
 ) select coalesce(jsonb_agg(to_jsonb(steps)),'[]'::jsonb) from steps
 );
end $$;
revoke all on function public.paramin_steps(integer) from public,anon;
grant execute on function public.paramin_steps(integer) to authenticated;
notify pgrst,'reload schema';
