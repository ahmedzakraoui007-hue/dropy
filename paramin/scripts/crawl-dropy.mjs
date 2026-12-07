import { mkdir, readdir, rm, writeFile } from "node:fs/promises";

const base = (process.env.DROPY_URL || "https://dropy.store").replace(/\/$/, "");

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
    const id = `dropy-${store.slug}`.slice(0, 40);
    const offers = (store.offers || []).map((o) => ({
      shop: id,
      id: String(o.id),
      name: String(o.name || ""),
      brand: o.brand || null,
      ean: o.gtin && /^\d{8,14}$/.test(o.gtin) ? o.gtin : null,
      price: Number(o.price),
      regular: o.compareAt && Number(o.compareAt) > Number(o.price) ? Number(o.compareAt) : null,
      inStock: Boolean(o.inStock),
      url: o.url,
      image: o.image || null,
      categories: o.category ? [o.category] : [],
    })).filter((o) => o.price > 0 && o.url);
    if (!offers.length) continue;
    keep.add(`${id}.json`);
    await writeFile(new URL(`${id}.json`, dir), JSON.stringify({ shop: id, name: store.name, url: store.url, source: "dropy", crawledAt, offers }));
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
