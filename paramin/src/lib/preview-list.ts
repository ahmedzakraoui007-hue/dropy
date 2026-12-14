"use server";

import {
  displayPrice,
  findByEan,
  getProduct,
  getProductById,
  suggest,
  type Product,
} from "./catalog";
import { FAV_MAX, parseFavs } from "./fav";

function option(p: Product) {
  return { id: p.id, title: p.title, price: displayPrice(p) };
}

export async function previewList(text: string, shared: boolean) {
  if (typeof text !== "string" || text.length > 2400) return [];
  if (shared) {
    return parseFavs(text)
      .map((f) => {
        const p = getProductById(f.id);
        return {
          term: f.id,
          quantity: f.quantity ?? 1,
          choices: p ? [option(p)] : [],
        };
      })
      .slice(0, FAV_MAX);
  }
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (lines.length > 10) return [];
  return lines.map((term) => {
    const query = term.slice(0, 80);
    if (/^\d{8,14}$/.test(query)) {
      const exact = findByEan(query);
      return { term, quantity: 1, choices: exact ? [option(exact)] : [] };
    }
    const choices =
      query.length < 2
        ? []
        : suggest(query, {})
            .products.slice(0, 4)
            .flatMap((item) => {
              const p = getProduct(item.slug);
              return p ? [option(p)] : [];
            });
    return { term, quantity: 1, choices };
  });
}
