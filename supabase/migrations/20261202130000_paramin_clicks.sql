CREATE TABLE IF NOT EXISTS public.paramin_clicks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  click_id text NOT NULL UNIQUE CHECK (char_length(click_id) BETWEEN 8 AND 40),
  product_id text NOT NULL CHECK (char_length(product_id) <= 16),
  product_title text CHECK (char_length(product_title) <= 300),
  shop text NOT NULL CHECK (char_length(shop) <= 40),
  price numeric(10, 3) CHECK (price >= 0 AND price < 100000),
  category text CHECK (char_length(category) <= 40),
  lang text CHECK (lang IN ('fr', 'ar'))
);

CREATE INDEX IF NOT EXISTS paramin_clicks_shop_created_idx ON public.paramin_clicks (shop, created_at DESC);
CREATE INDEX IF NOT EXISTS paramin_clicks_product_idx ON public.paramin_clicks (product_id);

ALTER TABLE public.paramin_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_clicks_insert_anon" ON public.paramin_clicks;
CREATE POLICY "paramin_clicks_insert_anon" ON public.paramin_clicks
  FOR INSERT TO anon, authenticated
  WITH CHECK (created_at > now() - interval '5 minutes' AND created_at < now() + interval '5 minutes');

REVOKE ALL ON public.paramin_clicks FROM anon, authenticated;
GRANT INSERT (click_id, product_id, product_title, shop, price, category, lang) ON public.paramin_clicks TO anon, authenticated;

CREATE OR REPLACE VIEW public.paramin_clicks_daily
WITH (security_invoker = true) AS
SELECT date_trunc('day', created_at AT TIME ZONE 'Africa/Tunis')::date AS day, shop, count(*) AS clicks, count(DISTINCT product_id) AS products
FROM public.paramin_clicks
GROUP BY 1, 2;

REVOKE ALL ON public.paramin_clicks_daily FROM anon, authenticated;
