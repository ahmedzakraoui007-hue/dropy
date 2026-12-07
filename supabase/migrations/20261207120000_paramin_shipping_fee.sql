ALTER TABLE public.paramin_shop_settings ADD COLUMN IF NOT EXISTS shipping_fee numeric(6, 3) CHECK (shipping_fee IS NULL OR (shipping_fee >= 0 AND shipping_fee < 100));
GRANT INSERT (shipping_fee) ON public.paramin_shop_settings TO authenticated;
GRANT UPDATE (shipping_fee) ON public.paramin_shop_settings TO authenticated;
