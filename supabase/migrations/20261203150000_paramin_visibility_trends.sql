CREATE TABLE IF NOT EXISTS public.paramin_impressions_daily (
  day date NOT NULL,
  shop text NOT NULL CHECK (char_length(shop) BETWEEN 2 AND 40),
  product_id text NOT NULL CHECK (char_length(product_id) <= 16),
  n integer NOT NULL DEFAULT 0,
  pos_sum integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, shop, product_id)
);

CREATE INDEX IF NOT EXISTS paramin_impressions_daily_shop_idx ON public.paramin_impressions_daily (shop, day DESC);

ALTER TABLE public.paramin_impressions_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_impressions_partner_read" ON public.paramin_impressions_daily;
CREATE POLICY "paramin_impressions_partner_read" ON public.paramin_impressions_daily
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

REVOKE ALL ON public.paramin_impressions_daily FROM anon, authenticated;
GRANT SELECT ON public.paramin_impressions_daily TO authenticated;

CREATE OR REPLACE FUNCTION public.paramin_track_view(p_product text, p_shops text[], p_positions integer[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  i integer;
  v_day date := (now() AT TIME ZONE 'Africa/Tunis')::date;
BEGIN
  IF p_product IS NULL OR char_length(p_product) > 16 OR p_shops IS NULL OR p_positions IS NULL
     OR cardinality(p_shops) <> cardinality(p_positions) OR cardinality(p_shops) > 60 THEN
    RETURN;
  END IF;
  FOR i IN 1 .. cardinality(p_shops) LOOP
    IF char_length(p_shops[i]) BETWEEN 2 AND 40 AND p_positions[i] BETWEEN 1 AND 60 THEN
      INSERT INTO public.paramin_impressions_daily (day, shop, product_id, n, pos_sum)
      VALUES (v_day, p_shops[i], p_product, 1, p_positions[i])
      ON CONFLICT (day, shop, product_id) DO UPDATE
        SET n = paramin_impressions_daily.n + 1, pos_sum = paramin_impressions_daily.pos_sum + excluded.pos_sum;
    END IF;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.paramin_track_view(text, text[], integer[]) FROM public;
GRANT EXECUTE ON FUNCTION public.paramin_track_view(text, text[], integer[]) TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.paramin_search_daily (
  day date NOT NULL,
  q text NOT NULL CHECK (char_length(q) BETWEEN 2 AND 80),
  n integer NOT NULL DEFAULT 0,
  results integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, q)
);

CREATE INDEX IF NOT EXISTS paramin_search_daily_day_idx ON public.paramin_search_daily (day DESC);

ALTER TABLE public.paramin_search_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_search_partner_read" ON public.paramin_search_daily;
CREATE POLICY "paramin_search_partner_read" ON public.paramin_search_daily
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.paramin_partners p WHERE p.user_id = auth.uid()));

REVOKE ALL ON public.paramin_search_daily FROM anon, authenticated;
GRANT SELECT ON public.paramin_search_daily TO authenticated;

CREATE OR REPLACE FUNCTION public.paramin_track_search(p_q text, p_results integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_q text := left(regexp_replace(lower(trim(coalesce(p_q, ''))), '\s+', ' ', 'g'), 80);
BEGIN
  IF char_length(v_q) < 2 THEN
    RETURN;
  END IF;
  INSERT INTO public.paramin_search_daily (day, q, n, results)
  VALUES ((now() AT TIME ZONE 'Africa/Tunis')::date, v_q, 1, greatest(0, least(coalesce(p_results, 0), 1000000)))
  ON CONFLICT (day, q) DO UPDATE SET n = paramin_search_daily.n + 1, results = excluded.results;
END;
$$;

REVOKE ALL ON FUNCTION public.paramin_track_search(text, integer) FROM public;
GRANT EXECUTE ON FUNCTION public.paramin_track_search(text, integer) TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.paramin_shop_daily (
  day date NOT NULL,
  shop text NOT NULL CHECK (char_length(shop) BETWEEN 2 AND 40),
  listed integer NOT NULL DEFAULT 0,
  in_stock integer NOT NULL DEFAULT 0,
  compared integer NOT NULL DEFAULT 0,
  cheapest integer NOT NULL DEFAULT 0,
  within2 integer NOT NULL DEFAULT 0,
  close5 integer NOT NULL DEFAULT 0,
  above30 integer NOT NULL DEFAULT 0,
  avg_gap numeric(6, 2) NOT NULL DEFAULT 0,
  PRIMARY KEY (day, shop)
);

ALTER TABLE public.paramin_shop_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_shop_daily_partner_read" ON public.paramin_shop_daily;
CREATE POLICY "paramin_shop_daily_partner_read" ON public.paramin_shop_daily
  FOR SELECT TO authenticated
  USING (public.is_paramin_partner(shop));

REVOKE ALL ON public.paramin_shop_daily FROM anon, authenticated;
GRANT SELECT ON public.paramin_shop_daily TO authenticated;

ALTER TABLE public.paramin_shop_settings ADD COLUMN IF NOT EXISTS followed text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.paramin_shop_settings DROP CONSTRAINT IF EXISTS paramin_shop_settings_followed_max;
ALTER TABLE public.paramin_shop_settings ADD CONSTRAINT paramin_shop_settings_followed_max CHECK (cardinality(followed) <= 8);
GRANT INSERT (followed) ON public.paramin_shop_settings TO authenticated;
GRANT UPDATE (followed) ON public.paramin_shop_settings TO authenticated;
