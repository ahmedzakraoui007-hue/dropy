export type PublicShopSettings = { shop: string; partner: boolean; free_shipping_from: number | null; excluded_products: string[]; shipping_fee?: number | null };

export async function getShopSettings(): Promise<Record<string, PublicShopSettings>> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return {};
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/paramin_shop_settings?select=shop,partner,free_shipping_from,shipping_fee,excluded_products`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300, tags: ["shop-settings"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return {};
    const rows = (await res.json()) as PublicShopSettings[];
    return Object.fromEntries(rows.map((r) => [r.shop, r]));
  } catch {
    return {};
  }
}
