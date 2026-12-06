CREATE TABLE IF NOT EXISTS public.paramin_price_alerts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 200 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  product_id text NOT NULL CHECK (char_length(product_id) <= 16),
  target numeric(10, 3) CHECK (target IS NULL OR (target > 0 AND target < 100000)),
  start_price numeric(10, 3),
  lang text NOT NULL DEFAULT 'fr' CHECK (lang IN ('fr', 'ar')),
  token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  active boolean NOT NULL DEFAULT true,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, product_id)
);

CREATE INDEX IF NOT EXISTS paramin_price_alerts_product_idx ON public.paramin_price_alerts (product_id) WHERE active;

ALTER TABLE public.paramin_price_alerts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.paramin_price_alerts FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.paramin_add_alert(p_email text, p_product text, p_target numeric, p_start numeric, p_lang text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
BEGIN
  IF v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR char_length(v_email) > 200 THEN
    RETURN 'bad_email';
  END IF;
  IF p_product IS NULL OR char_length(p_product) > 16 THEN
    RETURN 'bad_product';
  END IF;
  IF (SELECT count(*) FROM public.paramin_price_alerts WHERE email = v_email AND active) >= 20 THEN
    RETURN 'too_many';
  END IF;
  INSERT INTO public.paramin_price_alerts (email, product_id, target, start_price, lang)
  VALUES (v_email, p_product, CASE WHEN p_target > 0 AND p_target < 100000 THEN round(p_target, 3) END, round(p_start, 3), CASE WHEN p_lang = 'ar' THEN 'ar' ELSE 'fr' END)
  ON CONFLICT (email, product_id) DO UPDATE
    SET target = excluded.target, start_price = excluded.start_price, lang = excluded.lang, active = true, notified_at = NULL, created_at = now();
  RETURN 'ok';
END;
$$;

CREATE OR REPLACE FUNCTION public.paramin_remove_alert(p_token uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH d AS (DELETE FROM public.paramin_price_alerts WHERE token = p_token RETURNING 1)
  SELECT CASE WHEN EXISTS (SELECT 1 FROM d) THEN 'ok' ELSE 'not_found' END;
$$;

REVOKE ALL ON FUNCTION public.paramin_add_alert(text, text, numeric, numeric, text) FROM public;
REVOKE ALL ON FUNCTION public.paramin_remove_alert(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.paramin_add_alert(text, text, numeric, numeric, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paramin_remove_alert(uuid) TO anon, authenticated;
