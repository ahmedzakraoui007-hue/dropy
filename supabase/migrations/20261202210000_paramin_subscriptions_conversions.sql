CREATE TABLE IF NOT EXISTS public.paramin_subscriptions (
  shop text PRIMARY KEY CHECK (char_length(shop) BETWEEN 2 AND 40),
  status text NOT NULL DEFAULT 'trial' CHECK (status IN ('trial', 'active', 'expired', 'free')),
  trial_ends_at timestamptz,
  paid_until date,
  price_year numeric(10, 3) NOT NULL DEFAULT 490,
  commission_pct numeric(5, 2) NOT NULL DEFAULT 2,
  tracking_key text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.paramin_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_subscriptions_partner_read" ON public.paramin_subscriptions;
CREATE POLICY "paramin_subscriptions_partner_read" ON public.paramin_subscriptions
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

REVOKE ALL ON public.paramin_subscriptions FROM anon, authenticated;
GRANT SELECT ON public.paramin_subscriptions TO authenticated;

INSERT INTO public.paramin_subscriptions (shop, status, trial_ends_at)
SELECT DISTINCT shop, 'trial', now() + interval '30 days' FROM public.paramin_partners
ON CONFLICT (shop) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.paramin_conversions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shop text NOT NULL CHECK (char_length(shop) BETWEEN 2 AND 40),
  click_id text NOT NULL CHECK (char_length(click_id) BETWEEN 8 AND 40),
  product_id text,
  order_ref text NOT NULL CHECK (char_length(order_ref) BETWEEN 1 AND 64),
  total numeric(12, 3) NOT NULL CHECK (total >= 0 AND total < 1000000),
  items integer CHECK (items >= 0 AND items < 10000),
  currency text NOT NULL DEFAULT 'TND' CHECK (char_length(currency) <= 3),
  cancelled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (shop, order_ref)
);

CREATE INDEX IF NOT EXISTS paramin_conversions_shop_created_idx ON public.paramin_conversions (shop, created_at DESC);

ALTER TABLE public.paramin_conversions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_conversions_partner_read" ON public.paramin_conversions;
CREATE POLICY "paramin_conversions_partner_read" ON public.paramin_conversions
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

REVOKE ALL ON public.paramin_conversions FROM anon, authenticated;
GRANT SELECT ON public.paramin_conversions TO authenticated;

CREATE OR REPLACE FUNCTION public.paramin_record_conversion(p_key text, p_click text, p_order text, p_total numeric, p_items integer, p_currency text, p_cancel boolean)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop text;
  v_product text;
BEGIN
  SELECT shop INTO v_shop FROM public.paramin_subscriptions WHERE tracking_key = p_key;
  IF v_shop IS NULL THEN
    RETURN 'bad_key';
  END IF;
  IF p_cancel THEN
    UPDATE public.paramin_conversions SET cancelled = true, updated_at = now() WHERE shop = v_shop AND order_ref = left(p_order, 64);
    RETURN 'cancelled';
  END IF;
  SELECT product_id INTO v_product FROM public.paramin_clicks
  WHERE click_id = p_click AND shop = v_shop AND created_at > now() - interval '30 days';
  IF v_product IS NULL THEN
    RETURN 'unknown_click';
  END IF;
  INSERT INTO public.paramin_conversions (shop, click_id, product_id, order_ref, total, items, currency)
  VALUES (v_shop, p_click, v_product, left(p_order, 64), round(p_total, 3), p_items, upper(left(coalesce(p_currency, 'TND'), 3)))
  ON CONFLICT (shop, order_ref) DO UPDATE SET total = excluded.total, items = excluded.items, cancelled = false, updated_at = now();
  RETURN 'ok';
END;
$$;

REVOKE ALL ON FUNCTION public.paramin_record_conversion(text, text, text, numeric, integer, text, boolean) FROM public;
GRANT EXECUTE ON FUNCTION public.paramin_record_conversion(text, text, text, numeric, integer, text, boolean) TO anon, authenticated;
