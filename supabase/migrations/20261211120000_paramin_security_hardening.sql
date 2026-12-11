DROP POLICY IF EXISTS "paramin_shop_settings_read" ON public.paramin_shop_settings;
CREATE POLICY "paramin_shop_settings_anon_read" ON public.paramin_shop_settings
  FOR SELECT TO anon
  USING (true);

DROP POLICY IF EXISTS "paramin_shop_settings_partner_read" ON public.paramin_shop_settings;
CREATE POLICY "paramin_shop_settings_partner_read" ON public.paramin_shop_settings
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

REVOKE SELECT ON public.paramin_shop_settings FROM anon;
GRANT SELECT (shop, partner, free_shipping_from, shipping_fee, excluded_products, updated_at) ON public.paramin_shop_settings TO anon;
