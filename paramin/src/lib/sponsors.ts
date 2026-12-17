import { getCatalog, type Product } from "./catalog";

import { assess } from "./quality";
import { getShopSettings, type PublicShopSettings } from "./shop-settings";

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

type Campaign = Pick<Sponsorship, "shop" | "brand_slug" | "product_ids">;

export function selectCampaign(products: Product[], settings: Record<string, PublicShopSettings>, s: Campaign, limit = 6, category?: string, exclude?: string, matches?: (p: Product) => boolean) {
  if (!!s.shop === !!s.brand_slug) return [];
  const now = Date.now();
  const priority = new Map(s.product_ids.map((id, i) => [id, i]));
  const candidates: Product[] = [];
  for (const p of products) {
    if (p.id === exclude || (category && p.category !== category) || !p.images.length || p.inStockCount < 2) continue;
    if (s.shop ? !p.offers.some(o => o.shop === s.shop && o.inStock) : p.brandSlug !== s.brand_slug) continue;
    if (/coffret|pack|offert|\+/i.test(p.title) || (matches && !matches(p))) continue;
    const { offers, conflict, unusual } = assess(p, settings, now);
    if (conflict || unusual || offers.length < 2 || offers[0].price !== p.minPrice) continue;
    if (s.shop) {
      const mine = offers.find(o => o.shop === s.shop);
      if (!mine || mine.price > offers[0].price * 1.03 || mine.price !== shopPriceFor(p, s.shop)) continue;
    }
    candidates.push(p);
  }
  return candidates.sort((a,b) => (priority.get(a.id) ?? Infinity) - (priority.get(b.id) ?? Infinity) || b.inStockCount - a.inStockCount).slice(0,limit);
}

export async function sponsorProducts(s: Sponsorship, category?: string, limit = 6, exclude?: string, matches?: (p: Product) => boolean) {
  return selectCampaign(getCatalog().products, await getShopSettings(), s, limit, category, exclude, matches);
}
