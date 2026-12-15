create table public.paramin_feedback (
  id uuid primary key default gen_random_uuid(),
  product text not null check(product ~ '^([0-9a-f]{8}|[0-9a-f]{16})$'),
  voter uuid not null,
  stars smallint not null check(stars between 1 and 5),
  reason text not null check(reason in ('value','use','packaging','other')),
  created_at timestamptz not null default now(),
  approved boolean not null default false,
  unique(product,voter)
);
alter table public.paramin_feedback enable row level security;
revoke all on public.paramin_feedback from public,anon,authenticated;
grant select(id,product,stars,reason,created_at,approved),update(approved),delete on public.paramin_feedback to authenticated;
create policy paramin_feedback_admin on public.paramin_feedback for all to authenticated
using (public.is_admin()) with check(public.is_admin());

create function public.paramin_feedback_submit(p text,v uuid,s integer,r text) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  if (select count(*) from public.paramin_feedback where voter=v and created_at>now()-interval '1 day')>=10 then return false; end if;
  insert into public.paramin_feedback(product,voter,stars,reason) values(p,v,s,r)
  on conflict(product,voter) do nothing;
  return found;
end $$;
create function public.paramin_feedback_summary(p text) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('n',count(*),'avg',round(avg(stars),1),
    'value',count(*) filter(where reason='value'),
    'packaging',count(*) filter(where reason='packaging'),
    'use',count(*) filter(where reason='use'))
  from public.paramin_feedback where product=p and approved
$$;
revoke all on function public.paramin_feedback_submit(text,uuid,integer,text),public.paramin_feedback_summary(text) from public;
grant execute on function public.paramin_feedback_submit(text,uuid,integer,text),public.paramin_feedback_summary(text) to anon,authenticated;
