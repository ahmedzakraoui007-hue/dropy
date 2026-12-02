CREATE TABLE IF NOT EXISTS public.paramin_price_changes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id text NOT NULL CHECK (char_length(product_id) <= 200),
  title text CHECK (char_length(title) <= 300),
  shop text NOT NULL CHECK (char_length(shop) BETWEEN 2 AND 40),
  old_price numeric(10, 3),
  new_price numeric(10, 3),
  old_in_stock boolean,
  new_in_stock boolean,
  also_sold_by text[] NOT NULL DEFAULT '{}',
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS paramin_price_changes_changed_idx ON public.paramin_price_changes (changed_at DESC);
CREATE INDEX IF NOT EXISTS paramin_price_changes_product_idx ON public.paramin_price_changes (product_id, changed_at DESC);
CREATE INDEX IF NOT EXISTS paramin_price_changes_sold_by_idx ON public.paramin_price_changes USING gin (also_sold_by);

ALTER TABLE public.paramin_price_changes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "paramin_price_changes_partner_read" ON public.paramin_price_changes;
CREATE POLICY "paramin_price_changes_partner_read" ON public.paramin_price_changes
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.paramin_partners p
      WHERE p.user_id = auth.uid()
        AND (p.shop = paramin_price_changes.shop OR p.shop = ANY (paramin_price_changes.also_sold_by))
    )
  );

REVOKE ALL ON public.paramin_price_changes FROM anon, authenticated;
GRANT SELECT ON public.paramin_price_changes TO authenticated;
