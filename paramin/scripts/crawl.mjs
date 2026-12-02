import { writeFile, mkdir } from "node:fs/promises";
import { shops } from "./shops.mjs";

const UA = "Mozilla/5.0 (compatible; ParaminBot/0.1; comparateur de prix parapharmacie Tunisie)";
const DELAY_MS = 1200;
const MAX_PAGES = 250;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", rsquo: "’", lsquo: "‘", ndash: "–", mdash: "—", hellip: "…" };

export function decode(s) {
  return String(s ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => entities[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function validGtin(code) {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop();
  const sum = digits.reverse().reduce((acc, d, i) => acc + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

export function extractEan(...candidates) {
  for (const c of candidates) {
    const runs = decode(c).match(/\d{8,14}/g) || [];
    for (const r of runs) {
      const code = r.length === 12 ? "0" + r : r;
      if (validGtin(r) && !/^0+$/.test(r)) return code.length === 14 && code.startsWith("0") ? code.slice(1) : code;
    }
  }
  return null;
}

async function getJson(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
    if (!res.ok) return { status: res.status, data: null };
    return { status: res.status, data: await res.json() };
  } catch (e) {
    if (attempt >= 3) throw e;
    await sleep(5000 * attempt);
    return getJson(url, attempt + 1);
  }
}

async function crawlWoo(shop) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const size = shop.pageSize || 100;
    const qs = shop.noPerPage ? `page=${page}` : `per_page=${size}&page=${page}`;
    const { data } = await getJson(`${shop.url}${shop.apiPath || "/wp-json/wc/store/v1/products"}?${qs}`);
    if (!Array.isArray(data) || data.length === 0) break;
    for (const p of data) {
      const unit = 10 ** (p.prices?.currency_minor_unit ?? 3);
      const range = p.prices?.price_range;
      const price = Number(range?.min_amount ?? p.prices?.price) / unit;
      const regular = Number(p.prices?.regular_price) / unit;
      if (!price || p.prices?.currency_code !== "TND") continue;
      out.push({
        shop: shop.id,
        id: String(p.id),
        name: decode(p.name),
        brand: decode(p.brands?.[0]?.name) || null,
        ean: extractEan(p.sku),
        price,
        regular: regular > price ? regular : null,
        inStock: Boolean(p.is_in_stock),
        url: p.permalink,
        image: p.images?.[0]?.thumbnail || p.images?.[0]?.src || null,
        categories: (p.categories || []).map((c) => decode(c.name)),
      });
    }
    process.stdout.write(`\r${shop.id}: page ${page}, ${out.length} produits   `);
    if (data.length < size) break;
    await sleep(DELAY_MS);
  }
  return out;
}

async function crawlShopify(shop) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data } = await getJson(`${shop.url}/products.json?limit=250&page=${page}`);
    const products = data?.products || [];
    if (products.length === 0) break;
    for (const p of products) {
      const variants = p.variants || [];
      const v = variants.find((x) => x.available) || variants[0];
      if (!v) continue;
      const price = Number(v.price);
      const regular = Number(v.compare_at_price);
      if (!price) continue;
      out.push({
        shop: shop.id,
        id: String(p.id),
        name: decode(p.title),
        brand: decode(p.vendor) || null,
        ean: extractEan(v.barcode, v.sku),
        price,
        regular: regular > price ? regular : null,
        inStock: variants.some((x) => x.available),
        url: `${shop.url}/products/${p.handle}`,
        image: p.images?.[0]?.src || null,
        categories: [p.product_type, ...(Array.isArray(p.tags) ? p.tags : String(p.tags || "").split(","))].map(decode).filter(Boolean).slice(0, 8),
      });
    }
    process.stdout.write(`\r${shop.id}: page ${page}, ${out.length} produits   `);
    if (products.length < 250) break;
    await sleep(DELAY_MS);
  }
  return out;
}

async function main() {
  const only = process.argv.slice(2);
  const targets = only.length ? shops.filter((s) => only.includes(s.id)) : shops;
  await mkdir(new URL("../data/raw/", import.meta.url), { recursive: true });
  const results = await Promise.allSettled(
    targets.map(async (shop) => {
      const offers = shop.type === "shopify" ? await crawlShopify(shop) : await crawlWoo(shop);
      if (offers.length === 0) throw new Error("aucun produit lu, données précédentes conservées");
      await writeFile(new URL(`../data/raw/${shop.id}.json`, import.meta.url), JSON.stringify({ shop: shop.id, crawledAt: new Date().toISOString(), offers }));
      return { shop: shop.id, count: offers.length };
    }),
  );
  console.log("");
  for (const [i, r] of results.entries()) {
    console.log(targets[i].id, r.status === "fulfilled" ? `${r.value.count} produits` : `ERREUR ${r.reason?.message}`);
  }
}

if (import.meta.main) main();
