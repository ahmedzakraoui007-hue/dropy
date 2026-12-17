create or replace function public.paramin_reschedule(p_token uuid,p_due date)
returns boolean language plpgsql security definer set search_path='' as $$
declare today date := (now() at time zone 'Africa/Tunis')::date;
begin
  if p_token is null or (p_due is not null and (p_due-today) not in (7,15,30,45,60,90)) then
    return false;
  end if;
  update public.paramin_push set due=p_due,reminded=false
    where token=p_token and created_at>now()-interval '180 days'
    and (p_due is null or p_due<((created_at+interval '180 days') at time zone 'Africa/Tunis')::date);
  return found;
end $$;
revoke all on function public.paramin_reschedule(uuid,date) from public;
grant execute on function public.paramin_reschedule(uuid,date) to anon,authenticated;
