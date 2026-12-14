import type { Product } from "./catalog";
import { currentOffers } from "./current-offers";
import type { PublicShopSettings } from "./shop-settings";

export function volume(name: string) {
  const m = name.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(ml|cl|l)\b/i);
  if (!m || /\b(?:lot|pack|duo|coffret)\b|\+|\d\s*[x×]\s*\d/i.test(name))
    return null;
  return Math.round(
    Number(m[1].replace(",", ".")) *
      ({ l: 1000, cl: 10, ml: 1 }[m[2].toLowerCase()] ?? 1),
  );
}

export function assess(
  p: Product,
  settings: Record<string, PublicShopSettings>,
  now = Date.now(),
) {
  const fresh = currentOffers(p, settings, now);
  const size = volume(p.title);
  const seen = new Set<string>();
  const offers = fresh.filter((o) => {
    const v = size && volume(o.name || "");
    if (seen.has(o.shop) || (size && v && size !== v)) return false;
    seen.add(o.shop);
    return true;
  });
  const unusual =
    offers.length >= 4 &&
    offers[0].price < offers[Math.floor(offers.length / 2)].price * 0.4;
  return { offers, conflict: fresh.length > offers.length, unusual };
}
