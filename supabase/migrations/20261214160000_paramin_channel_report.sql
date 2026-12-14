create function public.paramin_channel_report(days integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
  return public.paramin_admin_report(days) || jsonb_build_object('channels', (
    with sessions as (
      select visit,bool_or(meta) as meta,bool_or(kind='view') as viewed,
        bool_or(kind='search') as searched,bool_or(kind='add') as added,
        bool_or(kind in ('click','transfer')) as exited
      from public.paramin_journey
      where created_at >= now()-make_interval(hours=>24*days)
      group by visit
    ), channels as (
      select meta,count(*) as visits,sum(viewed::int) as viewed,sum(searched::int) as searched,
        sum(added::int) as added,sum(exited::int) as exits
      from sessions group by meta
    )
    select coalesce(jsonb_agg(channels order by meta desc),'[]'::jsonb) from channels
  ));
end $$;
revoke all on function public.paramin_channel_report from public,anon;
grant execute on function public.paramin_channel_report to authenticated;
