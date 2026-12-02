CREATE TABLE IF NOT EXISTS public.paramin_partners (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  shop text NOT NULL CHECK (char_length(shop) BETWEEN 2 AND 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, shop)
);

CREATE INDEX IF NOT EXISTS paramin_partners_shop_idx ON public.paramin_partners (shop);

ALTER TABLE public.paramin_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_partners_select_own" ON public.paramin_partners;
CREATE POLICY "paramin_partners_select_own" ON public.paramin_partners
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

REVOKE ALL ON public.paramin_partners FROM anon, authenticated;
GRANT SELECT ON public.paramin_partners TO authenticated;

CREATE OR REPLACE FUNCTION public.is_paramin_partner(p_shop text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.paramin_partners WHERE user_id = auth.uid() AND shop = p_shop);
$$;

REVOKE ALL ON FUNCTION public.is_paramin_partner(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_paramin_partner(text) TO authenticated;

CREATE TABLE IF NOT EXISTS public.paramin_shop_settings (
  shop text PRIMARY KEY CHECK (char_length(shop) BETWEEN 2 AND 40),
  partner boolean NOT NULL DEFAULT false,
  free_shipping_from numeric(10, 3) CHECK (free_shipping_from >= 0 AND free_shipping_from < 10000),
  phone text CHECK (char_length(phone) <= 30),
  excluded_products text[] NOT NULL DEFAULT '{}' CHECK (cardinality(excluded_products) <= 1000),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.paramin_shop_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_shop_settings_read" ON public.paramin_shop_settings;
CREATE POLICY "paramin_shop_settings_read" ON public.paramin_shop_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "paramin_shop_settings_partner_insert" ON public.paramin_shop_settings;
CREATE POLICY "paramin_shop_settings_partner_insert" ON public.paramin_shop_settings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_paramin_partner(shop));

DROP POLICY IF EXISTS "paramin_shop_settings_partner_update" ON public.paramin_shop_settings;
CREATE POLICY "paramin_shop_settings_partner_update" ON public.paramin_shop_settings
  FOR UPDATE TO authenticated
  USING (public.is_paramin_partner(shop))
  WITH CHECK (public.is_paramin_partner(shop));

REVOKE ALL ON public.paramin_shop_settings FROM anon, authenticated;
GRANT SELECT ON public.paramin_shop_settings TO anon, authenticated;
GRANT INSERT (shop, free_shipping_from, phone, excluded_products, updated_at) ON public.paramin_shop_settings TO authenticated;
GRANT UPDATE (free_shipping_from, phone, excluded_products, updated_at) ON public.paramin_shop_settings TO authenticated;

DROP POLICY IF EXISTS "paramin_clicks_partner_read" ON public.paramin_clicks;
CREATE POLICY "paramin_clicks_partner_read" ON public.paramin_clicks
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

GRANT SELECT ON public.paramin_clicks TO authenticated;
