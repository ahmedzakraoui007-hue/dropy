CREATE TABLE IF NOT EXISTS public.paramin_sponsorships (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  brand_slug text CHECK (brand_slug IS NULL OR char_length(brand_slug) BETWEEN 1 AND 80),
  shop text CHECK (shop IS NULL OR char_length(shop) BETWEEN 2 AND 40),
  label text NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
  tagline_fr text CHECK (char_length(tagline_fr) <= 160),
  tagline_ar text CHECK (char_length(tagline_ar) <= 160),
  placements text[] NOT NULL DEFAULT '{home,category,guide,product}',
  categories text[] NOT NULL DEFAULT '{}',
  product_ids text[] NOT NULL DEFAULT '{}',
  starts_on date NOT NULL DEFAULT current_date,
  ends_on date NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_on >= starts_on),
  CHECK (brand_slug IS NOT NULL OR shop IS NOT NULL)
);

ALTER TABLE public.paramin_sponsorships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_sponsorships_public_read" ON public.paramin_sponsorships;
CREATE POLICY "paramin_sponsorships_public_read" ON public.paramin_sponsorships
  FOR SELECT TO anon, authenticated
  USING (active AND current_date BETWEEN starts_on AND ends_on);

REVOKE ALL ON public.paramin_sponsorships FROM anon, authenticated;
GRANT SELECT ON public.paramin_sponsorships TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.paramin_sponsor_daily (
  day date NOT NULL,
  sponsorship_id bigint NOT NULL REFERENCES public.paramin_sponsorships (id) ON DELETE CASCADE,
  placement text NOT NULL CHECK (char_length(placement) <= 20),
  impressions integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, sponsorship_id, placement)
);

ALTER TABLE public.paramin_sponsor_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.paramin_sponsor_daily FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.paramin_track_sponsor(p_id bigint, p_placement text, p_click boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_placement NOT IN ('home', 'category', 'guide', 'product') OR NOT EXISTS (SELECT 1 FROM public.paramin_sponsorships WHERE id = p_id) THEN
    RETURN;
  END IF;
  INSERT INTO public.paramin_sponsor_daily (day, sponsorship_id, placement, impressions, clicks)
  VALUES ((now() AT TIME ZONE 'Africa/Tunis')::date, p_id, p_placement, CASE WHEN p_click THEN 0 ELSE 1 END, CASE WHEN p_click THEN 1 ELSE 0 END)
  ON CONFLICT (day, sponsorship_id, placement) DO UPDATE
    SET impressions = paramin_sponsor_daily.impressions + excluded.impressions, clicks = paramin_sponsor_daily.clicks + excluded.clicks;
END;
$$;

REVOKE ALL ON FUNCTION public.paramin_track_sponsor(bigint, text, boolean) FROM public;
GRANT EXECUTE ON FUNCTION public.paramin_track_sponsor(bigint, text, boolean) TO anon, authenticated;
