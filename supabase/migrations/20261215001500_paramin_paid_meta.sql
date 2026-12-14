alter table public.paramin_journey
  drop constraint paramin_journey_kind_check,
  add constraint paramin_journey_kind_check check (kind in ('visit','search','view','add','basket','click','transfer','failed','compare','expand','shipping','cta_a','cta_b','meta_paid'));

create or replace function public.paramin_channel_report(days integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() or days is null or days not in (1,7,30) then raise insufficient_privilege; end if;
  return public.paramin_admin_report(days) || jsonb_build_object('channels', (
    with sessions as (
      select visit,bool_or(meta) as meta,bool_or(kind='view') as viewed,
        bool_or(kind='search') as searched,bool_or(kind='add') as added,
        bool_or(kind in ('click','transfer')) as exited,
        min(created_at) filter(where kind='compare') as opened_at,
        min(created_at) filter(where kind='meta_paid' and meta) as paid_at,
        min(created_at) filter(where kind='cta_a') as a_at,
        min(created_at) filter(where kind='cta_b') as b_at,
        max(created_at) filter(where kind='expand') as expand_at,
        max(created_at) filter(where kind='shipping') as shipping_at,
        max(created_at) filter(where kind='add') as added_at,
        max(created_at) filter(where kind in ('click','transfer')) as exit_at
      from public.paramin_journey
      where created_at >= now()-make_interval(hours=>24*days)
      group by visit
    ), channels as (
      select meta,count(*) as visits,sum(viewed::int) as viewed,sum(searched::int) as searched,
        sum(added::int) as added,sum(exited::int) as exits,
        count(opened_at) as compared,
        count(paid_at) as paid_sessions,
        count(*) filter(where exit_at>=paid_at) as paid_exits,
        count(*) filter(where a_at is not null and b_at is null) as a_seen,
        count(*) filter(where exit_at>=a_at and b_at is null) as a_exits,
        count(*) filter(where b_at is not null and a_at is null) as b_seen,
        count(*) filter(where exit_at>=b_at and a_at is null) as b_exits,
        count(*) filter(where expand_at>=opened_at) as expanded,
        count(*) filter(where shipping_at>=opened_at) as shipping,
        count(*) filter(where added_at>=opened_at) as compare_adds,
        count(*) filter(where exit_at>=opened_at) as compare_exits,
        min(opened_at) as first_compare
      from sessions group by meta
    )
    select coalesce(jsonb_agg(channels order by meta desc),'[]'::jsonb) from channels
  ));
end $$;
revoke all on function public.paramin_channel_report from public,anon;
grant execute on function public.paramin_channel_report to authenticated;
