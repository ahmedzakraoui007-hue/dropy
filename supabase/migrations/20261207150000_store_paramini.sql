ALTER TABLE public.store_products ADD COLUMN IF NOT EXISTS gtin text CHECK (gtin IS NULL OR gtin ~ '^[0-9]{8,14}$');
ALTER TABLE public.store_products ADD COLUMN IF NOT EXISTS brand text CHECK (brand IS NULL OR char_length(brand) <= 80);
CREATE INDEX IF NOT EXISTS store_products_gtin_idx ON public.store_products (gtin) WHERE gtin IS NOT NULL;
ALTER TABLE public.stores ADD COLUMN IF NOT EXISTS paramini_listed boolean NOT NULL DEFAULT false;
