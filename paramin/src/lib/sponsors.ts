import { getCatalog, getProductById, type Product } from "./catalog";

export type Placement = "home" | "category" | "guide" | "product";
export type Sponsorship = { id: number; brand_slug: string | null; shop: string | null; label: string; tagline_fr: string | null; tagline_ar: string | null; placements: string[]; categories: string[]; product_ids: string[] };

export async function getSponsorships(): Promise<Sponsorship[]> {
  const dev = process.env.NODE_ENV === "development" ? process.env.PARAMIN_DEV_SPONSOR : undefined;
  if (dev) return [dev.startsWith("shop:") ? { id: 0, brand_slug: null, shop: dev.slice(5), label: dev.slice(5), tagline_fr: null, tagline_ar: null, placements: ["home", "category", "guide", "product"], categories: [], product_ids: [] } : { id: 0, brand_slug: dev, shop: null, label: dev, tagline_fr: null, tagline_ar: null, placements: ["home", "category", "guide", "product"], categories: [], product_ids: [] }];
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/paramin_sponsorships?select=id,brand_slug,shop,label,tagline_fr,tagline_ar,placements,categories,product_ids&order=id`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300, tags: ["sponsorships"] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    return (await res.json()) as Sponsorship[];
  } catch {
    return [];
  }
}

export function pickSponsor(list: Sponsorship[], placement: Placement, category?: string, excludeBrand?: string | null) {
  const fits = list.filter((s) => s.placements.includes(placement) && (!category || !s.categories.length || s.categories.includes(category)) && (s.shop || s.brand_slug !== excludeBrand));
  if (!fits.length) return null;
  const day = Math.floor(Date.now() / 86400000);
  return fits[day % fits.length];
}

export function shopPriceFor(p: Product, shop: string) {
  return p.offers.find((o) => o.shop === shop && o.inStock)?.price ?? null;
}

export function sponsorProducts(s: Sponsorship, category?: string, limit = 6, exclude?: string): Product[] {
  if (s.shop) {
    const shop = s.shop;
    const ok = (p: Product) => {
      const mine = shopPriceFor(p, shop);
      return mine != null && p.minPrice != null && mine <= p.minPrice * 1.03 && p.inStockCount >= 2 && p.images.length > 0 && (!category || p.category === category) && p.id !== exclude && !/coffret|pack|offert|\+/i.test(p.title);
    };
    const chosen = s.product_ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p && ok(p)));
    const rest = getCatalog().products.filter(ok).sort((a, b) => b.inStockCount - a.inStockCount);
    const seen = new Set<string>();
    const out: Product[] = [];
    for (const p of [...chosen, ...rest]) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      out.push(p);
      if (out.length >= limit) break;
    }
    return out;
  }
  const chosen = s.product_ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p && p.inStockCount >= 1 && p.images.length && (!category || p.category === category)));
  const rest = getCatalog()
    .products.filter((p) => p.brandSlug === s.brand_slug && p.inStockCount >= 2 && p.images.length && (!category || p.category === category) && !/coffret|pack|offert|\+/i.test(p.title))
    .sort((a, b) => b.inStockCount - a.inStockCount);
  const seen = new Set<string>();
  const out: Product[] = [];
  for (const p of [...chosen, ...rest]) {
    if (seen.has(p.id) || p.id === exclude) continue;
    seen.add(p.id);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}
