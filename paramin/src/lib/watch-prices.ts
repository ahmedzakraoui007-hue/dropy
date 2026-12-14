"use server";

import { getProductById } from "./catalog";
import { parseFavs } from "./fav";
import { getShopSettings } from "./shop-settings";
import { currentOffers } from "./current-offers";

export async function watchPrices(input: string) {
  if (typeof input !== "string" || input.length > 1600) return [];
  const list = parseFavs(input).slice(0, 24);
  if (!list.length) return [];
  const settings = await getShopSettings();
  return list.map((f) => {
    const p = getProductById(f.id);
    const best = p && currentOffers(p, settings)[0];
    return {
      id: f.id,
      slug: p?.slug,
      title: p?.title,
      now: best?.price ?? null,
      was: f.price,
    };
  });
}
