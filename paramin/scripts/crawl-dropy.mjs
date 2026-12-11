import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { decode, extractEan } from "./crawl.mjs";

const base = (process.env.DROPY_URL || "https://dropy.store").replace(/\/$/, "");
const httpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

async function main() {
  const res = await fetch(`${base}/api/paramini/offers`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(120000) });
  if (!res.ok) throw new Error(`Boutiques Dropy illisibles : ${res.status}`);
  const data = await res.json();
  const dir = new URL("../data/raw/", import.meta.url);
  await mkdir(dir, { recursive: true });
  const crawledAt = new Date().toISOString();
  let n = 0;
  const keep = new Set();
  for (const store of data.stores || []) {
    const slug = String(store.slug || "").toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!slug) continue;
    const id = `dropy-${slug}`.slice(0, 40);
    const offers = (store.offers || []).map((o) => ({
      shop: id,
      id: String(o.id),
      name: decode(o.name),
      brand: decode(o.brand) || null,
      ean: extractEan(o.gtin),
      price: Number(o.price),
      regular: o.compareAt && Number(o.compareAt) > Number(o.price) ? Number(o.compareAt) : null,
      inStock: Boolean(o.inStock),
      url: httpUrl(o.url) ? o.url : "",
      image: httpUrl(o.image) ? o.image : null,
      categories: o.category ? [decode(o.category)] : [],
    })).filter((o) => Number.isFinite(o.price) && o.price > 0 && o.price <= 5000 && o.url);
    if (!offers.length) continue;
    keep.add(`${id}.json`);
    await writeFile(new URL(`${id}.json`, dir), JSON.stringify({ shop: id, name: decode(store.name) || id, url: httpUrl(store.url) ? store.url : "", source: "dropy", crawledAt, offers }));
    n++;
    console.log(`${id} ${offers.length} produits`);
  }
  for (const f of await readdir(dir)) if (f.startsWith("dropy-") && f.endsWith(".json") && !keep.has(f)) await rm(new URL(f, dir));
  console.log(`${n} boutiques Dropy lues.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
