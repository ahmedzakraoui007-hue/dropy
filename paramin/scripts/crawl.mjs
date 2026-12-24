import { writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { shops } from "./shops.mjs";

const UA = "Mozilla/5.0 (compatible; ParaminBot/0.1; +https://paramini.tn/a-propos; comparateur de prix parapharmacie Tunisie)";
const DELAY_MS = 1200;
const MAX_PAGES = 250;
const CONCURRENCY = 6;
const FAKE_EAN_RE = /^(1234567|2\d{12}$|0{4})/;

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
      if (validGtin(r) && !FAKE_EAN_RE.test(r)) return code.length === 14 && code.startsWith("0") ? code.slice(1) : code;
    }
  }
  return null;
}

async function getJson(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(120000) });
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      if (res.status === 400 && /invalid_page_number$/.test(body?.code ?? "")) return { status: res.status, data: [] };
      throw new Error("HTTP " + res.status);
    }
    return { status: res.status, data: await res.json() };
  } catch (e) {
    if (attempt >= 6 || e.message === "HTTP 429" || /^HTTP 4(?!29)/.test(e.message)) throw e;
    await sleep(5000 * attempt + Math.random() * 2000);
    return getJson(url, attempt + 1);
  }
}

export async function crawlWoo(shop) {
  const out = [];
  const seen = new Set();
  const maxPages = shop.maxPages || MAX_PAGES;
  for (let page = 1; page <= maxPages; page++) {
    const size = shop.pageSize || 100;
    const qs = shop.defaultOrder ? "page="+page+"&per_page="+size : shop.noPerPage ? `page=${page}` : `per_page=${size}&page=${page}&orderby=id&order=asc`;
    const { data } = await getJson(`${shop.url}${shop.apiPath || "/wp-json/wc/store/v1/products"}?${qs}`);
    if (!Array.isArray(data)) throw new Error("Réponse WooCommerce invalide");
    if (data.length === 0) break;
    for (const p of data) {
      const pid = String(p.id);
      if (seen.has(pid)) continue;
      seen.add(pid);
      const unit = 10 ** (p.prices?.currency_minor_unit ?? 3);
      const range = p.prices?.price_range;
      const price = Number(range?.min_amount ?? p.prices?.price) / unit;
      const regular = Number(p.prices?.regular_price) / unit;
      if (!Number.isFinite(price) || price <= 0 || price > 5000 || p.prices?.currency_code !== "TND") continue;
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

export async function crawlShopify(shop) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data } = await getJson(`${shop.url}/products.json?limit=250&page=${page}`);
    const products = data?.products;
    if (!Array.isArray(products)) throw new Error("Réponse Shopify invalide");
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
  const targets = only[0] === "--missing"
    ? shops.filter((s) => !existsSync(new URL("../data/raw/" + s.id + ".json", import.meta.url)))
    : only.length ? shops.filter((s) => only.includes(s.id)) : shops;
  await mkdir(new URL("../data/raw/", import.meta.url), { recursive: true });
  const results = new Array(targets.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < targets.length) {
      const idx = cursor++;
      const shop = targets[idx];
      try {
        const offers = shop.type === "shopify" ? await crawlShopify(shop) : await crawlWoo(shop);
        if (offers.length === 0) throw new Error("aucun produit lu, données précédentes conservées");
        await writeFile(new URL(`../data/raw/${shop.id}.json`, import.meta.url), JSON.stringify({ shop: shop.id, crawledAt: new Date().toISOString(), offers }));
        results[idx] = { status: "fulfilled", value: { shop: shop.id, count: offers.length } };
      } catch (reason) {
        results[idx] = { status: "rejected", reason };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, targets.length) }, worker));
  console.log("");
  let failed = 0;
  for (const [i, r] of results.entries()) {
    if (r.status === "rejected") failed++;
    console.log(targets[i].id, r.status === "fulfilled" ? `${r.value.count} produits` : `ERREUR ${r.reason?.message}`);
  }
  if (targets.length && failed === targets.length) process.exitCode = 1;
}

if (import.meta.main) main();
