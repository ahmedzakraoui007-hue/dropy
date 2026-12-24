import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function metrics(name) {
  const catalog = JSON.parse(await readFile(new URL("../data/" + name, import.meta.url), "utf8"));
  const stock = new Map();
  let offers = 0;
  for (const p of catalog.products) {
    for (const o of p.offers) {
      offers++;
      if (o.inStock) stock.set(o.shop, (stock.get(o.shop) || 0) + 1);
    }
  }
  return { stock, offers, products: catalog.products.length };
}

const old = await metrics("catalog-prev.json");
const next = await metrics("catalog.json");
assert(old.stock.size > 0 && next.products >= old.products * 0.98 && next.offers >= old.offers * 0.98);
for (const [shop, count] of old.stock) {
  assert((next.stock.get(shop) || 0) >= count * 0.90, "Baisse inattendue du stock de " + shop);
}
const added = [...next.stock.keys()].filter((shop) => !old.stock.has(shop));
assert(added.length > 0, "Aucune nouvelle boutique avec stock");
console.log("Nouvelles boutiques avec stock", added);
