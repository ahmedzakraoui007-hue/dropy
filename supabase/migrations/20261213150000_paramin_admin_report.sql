create function public.paramin_admin_report(days integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  span interval := make_interval(hours => days * 24);
  start_at timestamptz := now() - span;
  step_size interval := case when days=1 then interval '1 hour' else interval '24 hours' end;
begin
  if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
  return public.paramin_dashboard(days) || (
    with clicks as (
      select created_at,shop,product_id from public.paramin_clicks where created_at >= start_at-span and created_at < now()
    ), ranks as (
      select shop as id, count(*) filter(where created_at>=start_at) as n,
        count(*) filter(where created_at<start_at) as previous, count(distinct product_id) filter(where created_at>=start_at) as products
      from clicks group by shop
    ), items as (
      select product_id as id,count(*) filter(where created_at>=start_at) as n,
        count(*) filter(where created_at<start_at) as previous
      from clicks group by product_id
    ), series as (
      select point, count(c.created_at) filter(where c.created_at>=start_at) as n,
        count(c.created_at) filter(where c.created_at<start_at) as previous
      from generate_series(start_at,now()-step_size,step_size) point
      left join clicks c on date_bin(step_size,c.created_at,start_at) in (point,point-span)
      group by point
    )
    select jsonb_build_object(
      'asof',now(),'previous',(select count(*) from clicks where created_at<start_at),
      'series',(select jsonb_agg(series order by point) from series),
      'shops',(select jsonb_agg(ranks order by n desc,id) from ranks),
      'top',(select jsonb_agg(x) from (select * from items where n>0 order by n desc,id limit 200) x),
      'products',(select jsonb_agg(x) from (select product as id,count(distinct visit) as n from public.paramin_journey where created_at>=start_at and kind='view' and product is not null group by product order by n desc,product limit 200) x)
    )
  );
end $$;
revoke all on function public.paramin_admin_report from public,anon;
grant execute on function public.paramin_admin_report to authenticated;
