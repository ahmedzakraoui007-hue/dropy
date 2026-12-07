import { SHIPPING } from "@/content/shipping";
import type { PublicShopSettings } from "./shop-settings";

export type Ship = { fee: number | null; freeFrom: number | null };

export function shippingOf(shop: string, settings?: PublicShopSettings): Ship {
  const base = SHIPPING[shop];
  const fee = settings?.shipping_fee ?? base?.fee ?? null;
  const freeFrom = settings?.free_shipping_from ?? base?.freeFrom ?? null;
  return { fee: fee == null ? null : Number(fee), freeFrom: freeFrom == null ? null : Number(freeFrom) };
}

export function delivered(price: number, s: Ship): { ship: number | null; total: number | null } {
  if (s.freeFrom != null && price >= s.freeFrom) return { ship: 0, total: price };
  if (s.fee == null) return { ship: null, total: null };
  return { ship: s.fee, total: Math.round((price + s.fee) * 1000) / 1000 };
}
