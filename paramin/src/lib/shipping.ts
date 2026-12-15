import { SHIPPING } from "@/content/shipping";
import type { PublicShopSettings } from "./shop-settings";

import type { Product } from "./catalog";

export type Ship = { fee: number | null; freeFrom: number | null; strict?: boolean };

export type Area = "tunis" | "other";

export function shippingOf(shop: string, settings?: PublicShopSettings, area?: Area): Ship {
  const base = SHIPPING[shop];
  const fee = settings?.shipping_fee ?? (shop === "parashop" || shop === "tunisiepara"
    ? area === "tunis" ? 2.9 : area === "other" ? base?.fee : null
    : base?.fee) ?? null;
  const freeFrom = settings?.free_shipping_from ?? base?.freeFrom ?? null;
  return { ...(shop === "tunisiepara" && settings?.free_shipping_from == null ? {strict:true} : {}), fee: fee == null ? null : Number(fee), freeFrom: freeFrom == null ? null : Number(freeFrom) };
}

export function delivered(price: number, s: Ship): { ship: number | null; total: number | null } {
  if (s.strict && price === s.freeFrom) return { ship: null, total: null };
  if (s.freeFrom != null && price >= s.freeFrom) return { ship: 0, total: price };
  if (s.fee == null) return { ship: null, total: null };
  return { ship: s.fee, total: Math.round((price + s.fee) * 1000) / 1000 };
}

type BasketProduct = Product & { quantity?: number };

export function basketQuotes(products: BasketProduct[], settings: Record<string, PublicShopSettings>, area?: Area) {
  if (!products.length) return [];
  const shops = [...new Set(products[0].offers.map(o => o.shop))];
  return shops.flatMap(shop => {
    const lines = products.flatMap(p => {
      if (settings[shop]?.excluded_products?.includes(p.id)) return [];
      const offer = p.offers.find(o => o.shop === shop && o.inStock);
      const quantity = p.quantity ?? 1;
      return offer ? [{
        id: p.id, title: p.title, quantity, checkedAt: offer.checkedAt,
        price: Math.round(offer.price * 1000) * quantity / 1000,
      }] : [];
    });
    if (lines.length !== products.length) return [];
    const subtotal = lines.reduce((sum, line) => sum + Math.round(line.price * 1000), 0) / 1000;
    return [{ shop, lines, subtotal, ...delivered(subtotal, shippingOf(shop, settings[shop], area)) }];
  }).sort((a, b) => (a.total ?? Infinity) - (b.total ?? Infinity) || a.subtotal - b.subtotal);
}

export const splitLimit = 10;

export function splitBasket(products: BasketProduct[], settings: Record<string, PublicShopSettings>, singleTotal: number | null, area?: Area) {
  if (products.length < 2 || products.length > splitLimit) return null;
  let best: { total: number; parcels: ReturnType<typeof basketQuotes> } | null = null;
  const full = (1 << products.length) - 1;
  for (let mask = 1; mask < full; mask += 2) {
    const first = products.filter((_, i) => mask & (1 << i));
    const second = products.filter((_, i) => !(mask & (1 << i)));
    const left = basketQuotes(first, settings, area).slice(0, 2);
    const right = basketQuotes(second, settings, area).slice(0, 2);
    for (const a of left) {
      for (const b of right) {
        if (a.shop === b.shop || a.total == null || b.total == null) continue;
        const total = Math.round((a.total + b.total) * 1000) / 1000;
        if (total < (best?.total ?? singleTotal ?? Infinity)) best = { total, parcels: [a, b] };
      }
    }
  }
  return best;
}
