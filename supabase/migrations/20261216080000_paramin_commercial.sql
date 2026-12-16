create table public.paramin_crm (
 id uuid primary key default gen_random_uuid(),
 company text not null check(char_length(trim(company)) between 1 and 160),
 contact text not null default '' check(length(contact)<=300),
 source text not null default '' check(length(source)<=500),
 stage text not null default 'new' check(stage in ('new','contact','pilot','won','lost')),
 follow_up date, monthly numeric(10,3) not null default 0 check(monthly>=0),
 notes text not null default '' check(length(notes)<=3000),
 updated_at timestamptz not null default now()
);
alter table public.paramin_crm enable row level security;
revoke all on public.paramin_crm from public,anon,authenticated;
grant select,insert,update on public.paramin_crm to authenticated;
create policy commercial_admin on public.paramin_crm to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.paramin_crm(company,contact,source,notes) values
 ('Titania Tunisie','contact@titania.tn · +216 98 188 870','https://titania.tn/','Distribution Titania · demander le responsable commercial'),
 ('RamaPharm','contact@ramapharm.tn · +216 70 736 416','https://www.ramapharm.tn/contact/','Galderma et Fiderma'),
 ('Tahri Company','contact@tahri-company.com','https://www.balea.tn/contactus','Balea, Kamill et Glysolid'),
 ('BioPharma Service','contact@biopharma-service.com','https://www.biopharma-service.com/','Distribution dermocosmétique · activité à reconfirmer'),
 ('CPM Tunisie','contact@cpm.com.tn · +216 29 910 080','https://www.cpm.com.tn/fr/','Consortium Parapharmaceutique et Médical · gamme Exfoliac'),
 ('NUXE','Formulaire de la marque via la FAQ','https://fr.nuxe.com/pages/faq1/faq','Demander le distributeur tunisien. Contact marque uniquement.'),
 ('SVR Tunisie','Formulaire de la marque','https://tn.svr.com/pages/contact','Demander une mise en relation avec le distributeur tunisien');

create table public.paramin_renewals(
 id uuid primary key default gen_random_uuid(),
 shop text not null, requested_by uuid references auth.users on delete set null,
 amount numeric(10,3) not null check(amount>0), commission numeric(5,2) not null,
 state text not null default 'pending' check(state in ('pending','paid','cancelled')),
 requested_at timestamptz not null default now(), processed_at timestamptz,
 processed_by uuid references auth.users on delete set null, receipt text unique, expires date
);
create unique index paramin_pending_shop on public.paramin_renewals(shop) where state='pending';
alter table public.paramin_renewals enable row level security;
revoke all on public.paramin_renewals from public,anon,authenticated;
grant select(id,shop,amount,commission,state,requested_at,processed_at,expires) on public.paramin_renewals to authenticated;
create policy view_renewals on public.paramin_renewals for select to authenticated using(public.is_admin() or public.is_paramin_partner(shop));

create function public.paramin_plan(p_shop text,p_action text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not public.is_paramin_partner(p_shop) then raise insufficient_privilege; end if;
 if p_action='trial' then
   insert into public.paramin_subscriptions(shop,status,trial_ends_at) values(p_shop,'trial',now()+interval '30 days') on conflict(shop) do nothing;
 elsif p_action='request' then
   insert into public.paramin_renewals(shop,requested_by,amount,commission)
   select p_shop,auth.uid(),coalesce(s.price_year,490),coalesce(s.commission_pct,2)
   from (select 1) as dummy left join public.paramin_subscriptions s on s.shop=p_shop
   on conflict(shop) where state='pending' do nothing;
 else raise invalid_parameter_value;
 end if;
end $$;
create function public.paramin_settle(p_id uuid,p_paid boolean,p_receipt text,p_amount numeric) returns void language plpgsql security definer set search_path='' as $$
declare item public.paramin_renewals; until_date date;
begin
 if auth.uid() is null or not public.is_admin() then raise insufficient_privilege; end if;
 select * into strict item from public.paramin_renewals where id=p_id and state='pending' for update;
 if p_paid then
   if p_amount is distinct from item.amount or p_receipt is null or length(trim(p_receipt)) not between 4 and 100 then raise invalid_parameter_value; end if;
   insert into public.paramin_subscriptions as s(shop,status,paid_until,price_year,commission_pct)
   values(item.shop,'active',(current_date+interval '1 year')::date-1,item.amount,item.commission)
   on conflict(shop) do update set status='active',paid_until=(greatest(current_date,case when s.status='active' then s.paid_until+1 when s.status='trial' then s.trial_ends_at::date+1 end)+interval '1 year')::date-1,
     price_year=item.amount,commission_pct=item.commission
   returning paid_until into until_date;
 end if;
 update public.paramin_renewals set state=case when p_paid then 'paid' else 'cancelled' end,
 receipt=case when p_paid then upper(trim(p_receipt)) end, processed_by=auth.uid(),processed_at=now(),expires=until_date where id=p_id;
end $$;
revoke all on function public.paramin_plan(text,text),public.paramin_settle(uuid,boolean,text,numeric) from public,anon;
grant execute on function public.paramin_plan(text,text),public.paramin_settle(uuid,boolean,text,numeric) to authenticated;

create table public.paramin_report_prefs(
 user_id uuid not null default auth.uid(),shop text not null, lang text not null check(lang in ('fr','ar')),
 enabled boolean not null, primary key(user_id,shop),
 foreign key(user_id,shop) references public.paramin_partners(user_id,shop) on delete cascade
);
alter table public.paramin_report_prefs enable row level security;
revoke all on public.paramin_report_prefs from public,anon,authenticated;
grant select,insert,update on public.paramin_report_prefs to authenticated;
create policy own_reports on public.paramin_report_prefs to authenticated using(user_id=auth.uid() and public.is_paramin_partner(shop)) with check(user_id=auth.uid() and public.is_paramin_partner(shop));
create table public.paramin_report_log(
 user_id uuid not null,shop text not null,week date not null,
 status text not null check(status in ('sending','sent','failed')),
 updated_at timestamptz not null default now(), primary key(user_id,shop,week),
 foreign key(user_id,shop) references public.paramin_report_prefs(user_id,shop) on delete cascade
);
alter table public.paramin_report_log enable row level security;
revoke all on public.paramin_report_log from public,anon,authenticated;
grant select,insert,update on public.paramin_report_log to service_role;
create function public.paramin_weekly() returns table(user_id uuid,shop text,lang text,email text,week date,clicks bigint,previous bigint,impressions bigint)
language sql security definer set search_path='' as $$
 with w as (select date_trunc('week',now() at time zone 'Africa/Tunis')::date as finish)
 select p.user_id,p.shop,p.lang,u.email::text,w.finish-7,
 (select count(*) from public.paramin_clicks c where c.shop=p.shop and c.created_at>=((w.finish-7)::timestamp at time zone 'Africa/Tunis') and c.created_at<(w.finish::timestamp at time zone 'Africa/Tunis')),
 (select count(*) from public.paramin_clicks c where c.shop=p.shop and c.created_at>=((w.finish-14)::timestamp at time zone 'Africa/Tunis') and c.created_at<((w.finish-7)::timestamp at time zone 'Africa/Tunis')),
 coalesce((select sum(i.n) from public.paramin_impressions_daily i where i.shop=p.shop and i.day>=w.finish-7 and i.day<w.finish),0)::bigint
 from public.paramin_report_prefs p join auth.users u on u.id=p.user_id cross join w
 where p.enabled and u.email_confirmed_at is not null and u.email is not null and u.deleted_at is null and coalesce(u.banned_until,now())<=now()
 and not exists(select 1 from public.paramin_report_log l where l.shop=p.shop and l.user_id=p.user_id and l.week=w.finish-7 and l.status in ('sent','sending'))
$$;
revoke all on function public.paramin_weekly() from public,anon,authenticated;
grant execute on function public.paramin_weekly() to service_role;
notify pgrst,'reload schema';
