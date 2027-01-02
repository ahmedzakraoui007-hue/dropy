import assert from "node:assert/strict";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url);
const { brandCategoryCombos, brandCategories, stats: catalogStats, categoryCounts, savings, brands, resolveProduct, search, suggest, findByEan, getProductById, getCatalog } = load("../src/lib/catalog.ts");
const { products, generatedAt } = getCatalog();
assert.ok(products.length);
const stats = new Map();
for (const product of products) {
  assert.equal(getProductById(product.id), product);
  assert.equal(resolveProduct(product.slug).product, product);
  if (product.id.length === 16) {
    assert.equal(resolveProduct(product.slug.slice(0, -8)).redirect, product.slug);
    assert.equal(getProductById(product.id.slice(0, 8)), undefined);
  }
  assert.equal(new Set(product.offers.map(o => o.shop)).size, product.offers.length);
  const available = product.offers.filter(o => o.inStock);
  assert.equal(available.length, product.inStockCount);
  if (available.length) assert.equal(product.minPrice, Math.min(...available.map(o => o.price)));
  for (const offer of product.offers) {
    assert.ok(offer.price > 0 && Number.isFinite(offer.price));
    assert.ok(["https:", "http:"].includes(new URL(offer.url).protocol));
    const row = stats.get(offer.shop) ?? { offres: 0, anciennes72h: 0, dateInconnue: 0 };
    row.offres++;
    if (!Number.isFinite(Date.parse(offer.checkedAt))) row.dateInconnue++;
    else if (Date.parse(generatedAt) - Date.parse(offer.checkedAt) > 259200000) row.anciennes72h++;
    stats.set(offer.shop, row);
  }
}
for (const q of ["واقي شمس", "شامبو", "سيرافي", "فيتامين سي", "Effaclar"]) {
  const { total, items } = search({ q });
  assert.ok(total > 0 && total < products.length, q);
  console.log(q, total, items[0].title);
}
assert.equal(search({ q: "effaclr" }).total, search({ q: "effaclar" }).total);
assert.equal(suggest("effaclr", {}).products[0].slug, suggest("effaclar", {}).products[0].slug);
assert.equal(search({ q: "999999999999999999" }).total, 0);
const compared = products.filter(p => p.inStockCount >= 2);
assert.equal(catalogStats().compared, compared.length);
assert.equal(catalogStats().gap, compared.length ? Math.round(compared.reduce((n, p) => n + savings(p), 0) / compared.length * 100) : 0);
assert.equal(Object.values(categoryCounts()).reduce((a, b) => a + b, 0), products.length);
const combos = brandCategoryCombos();
const expected = new Map();
for (const p of compared) {
  if (!p.brandSlug || p.category === "autres") continue;
  const key = p.brandSlug + "/" + p.category;
  expected.set(key, (expected.get(key) ?? 0) + 1);
}
for (const item of combos) {
  assert.equal(item.compared, expected.get(item.brand + "/" + item.category));
  assert.ok(item.compared >= 2);
  assert.ok(brandCategories(item.brand).some(([cat]) => cat === item.category));
}
console.log(combos.length, "pages marque/catégorie comparables par langue");
const popular = brands();
const first = popular.shift();
assert.equal(brands()[0]?.slug, first?.slug);
const sample = products.find(p => p.brandSlug && p.inStockCount >= 2);
assert.ok(sample);
for (const filter of [{ category: sample.category }, { brand: sample.brandSlug }, { category: sample.category, brand: sample.brandSlug, onlyCompared: true }]) {
  const fast = search(filter);
  const full = search({ ...filter, facets: true });
  assert.equal(fast.total, full.total);
  assert.deepEqual(fast.items.map(p => p.id), full.items.map(p => p.id));
}
const scanned = products.find(p => p.ean && p.ean.length === 13);
assert.ok(findByEan(scanned.ean));
console.table(Object.fromEntries(stats));
const totals = [...stats.values()].reduce((sum, row) => ({
  offers: sum.offers + row.offres,
  stale: sum.stale + row.anciennes72h,
  unknown: sum.unknown + row.dateInconnue,
}), { offers: 0, stale: 0, unknown: 0 });
console.log(products.length, "produits vérifiés", totals);

for (const [sort, sign] of [["prix-asc", 1], ["prix-desc", -1]]) {
  const { items } = search({ category: "solaire", sort, perPage: products.length });
  const firstSoldOut = items.findIndex(p => p.inStockCount === 0);
  const available = firstSoldOut < 0 ? items : items.slice(0, firstSoldOut);
  assert.ok(available.length > 0);
  assert.ok(items.slice(available.length).every(p => p.inStockCount === 0), sort);
  assert.ok(available.every((p, i) => !i || sign * (p.minPrice - available[i - 1].minPrice) >= 0), sort);
}
console.log("Tri par prix : produits en rupture en fin de liste");
