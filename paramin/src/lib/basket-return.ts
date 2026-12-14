"use server";

import { getProductById } from "./catalog";
import { currentOffers } from "./current-offers";
import { parseFavs } from "./fav";
import { getShopSettings } from "./shop-settings";

export async function basketDrop(raw: string) {
  if (typeof raw !== "string" || raw.length > 2400) return null;
  const list = parseFavs(raw);
  if (!list.length) return null;
  const settings = await getShopSettings();
  let best = null;
  for (const item of list) {
    if (!item.price || item.price <= 0) continue;
    const p = getProductById(item.id);
    if (!p) continue;
    const offer = currentOffers(p, settings)[0];
    if (!offer) continue;
    const diff = Math.round((item.price - offer.price) * 1000);
    if (diff > 0 && (!best || best.diff < diff))
      best = { diff, title: p.title, price: offer.price };
  }
  return best;
}
