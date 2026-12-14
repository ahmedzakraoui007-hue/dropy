import type { Product } from "./catalog";
import type { PublicShopSettings } from "./shop-settings";

export function currentOffers(
  p: Product,
  settings: Record<string, PublicShopSettings>,
  now = Date.now(),
) {
  return p.offers
    .filter((o) => {
      const age = now - Date.parse(o.checkedAt ?? "");
      return (
        o.inStock &&
        o.price > 0 &&
        age >= 0 &&
        age <= 72 * 3600000 &&
        !settings[o.shop]?.excluded_products?.includes(p.id)
      );
    })
    .sort((a, b) => a.price - b.price);
}
