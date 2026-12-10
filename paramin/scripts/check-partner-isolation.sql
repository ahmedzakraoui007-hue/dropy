begin;
set transaction read only;
do $$
declare
  first_user uuid;
  second_user uuid;
  first_shop text;
  second_shop text;
begin
  select a.user_id, b.user_id, a.shop, b.shop
  into first_user, second_user, first_shop, second_shop
  from public.paramin_partners a
  join public.paramin_partners b on a.user_id <> b.user_id and a.shop <> b.shop
  where not exists (
    select 1 from public.paramin_partners x
    where (x.user_id = a.user_id and x.shop = b.shop)
       or (x.user_id = b.user_id and x.shop = a.shop)
  ) limit 1;
  if first_user is null then
    raise exception 'Deux partenaires de boutiques distinctes sont nécessaires';
  end if;
  perform set_config('paramini.first_user', first_user::text, true);
  perform set_config('paramini.second_user', second_user::text, true);
  perform set_config('paramini.first_shop', first_shop, true);
  perform set_config('paramini.second_shop', second_shop, true);
end $$;

set local role authenticated;
do $$
declare
  side text;
  other_side text;
  partner_id text;
  own_shop text;
  other_shop text;
begin
  foreach side in array array['first', 'second'] loop
    other_side := case when side = 'first' then 'second' else 'first' end;
    partner_id := current_setting('paramini.' || side || '_user');
    own_shop := current_setting('paramini.' || side || '_shop');
    other_shop := current_setting('paramini.' || other_side || '_shop');
    perform set_config('request.jwt.claim.sub', partner_id, true);
    perform set_config('request.jwt.claims', json_build_object('sub', partner_id, 'role', 'authenticated')::text, true);
    if not exists (select 1 from public.paramin_partners where shop = own_shop)
       or exists (select 1 from public.paramin_partners where user_id <> partner_id::uuid)
       or exists (select 1 from public.paramin_subscriptions where shop = other_shop)
       or exists (select 1 from public.paramin_conversions where shop = other_shop)
       or public.is_paramin_partner(other_shop) then
      raise exception 'Isolation partenaire incorrecte';
    end if;
  end loop;
end $$;
rollback;
