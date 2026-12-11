import { readFile } from "node:fs/promises";

const base = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const dry = process.argv.includes("--dry");

function stats(catalog) {
  const m = new Map();
  const get = (shop) => m.get(shop) || m.set(shop, { listed: 0, in_stock: 0, compared: 0, cheapest: 0, within2: 0, close5: 0, above30: 0, gapSum: 0 }).get(shop);
  for (const p of catalog.products) {
    const stock = p.offers.filter((o) => o.inStock && o.price > 0);
    for (const o of p.offers) {
      const e = get(o.shop);
      e.listed++;
      if (!o.inStock) continue;
      e.in_stock++;
      const others = stock.filter((x) => x.shop !== o.shop);
      if (!others.length) continue;
      const best = Math.min(...others.map((x) => x.price));
      if (o.price / best > 2 || best / o.price > 2) continue;
      e.compared++;
      const gap = ((o.price - best) / best) * 100;
      if (o.price <= best) e.cheapest++;
      if (gap <= 2) e.within2++;
      if (gap > 0 && gap <= 5) e.close5++;
      if (gap > 30) e.above30++;
      e.gapSum += Math.max(0, gap);
    }
  }
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
  return [...m.entries()].map(([shop, e]) => ({ day, shop, listed: e.listed, in_stock: e.in_stock, compared: e.compared, cheapest: e.cheapest, within2: e.within2, close5: e.close5, above30: e.above30, avg_gap: e.compared ? Math.round((e.gapSum / e.compared) * 100) / 100 : 0 }));
}

async function rest(path, init) {
  const res = await fetch(`${base}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(init?.headers || {}) },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`${init?.method || "GET"} ${path} : ${res.status} ${await res.text()}`);
}

async function main() {
  const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
  const rows = stats(catalog);
  console.log(`Relevé du jour pour ${rows.length} parapharmacies.`);
  if (dry) return console.log(rows.slice(0, 3));
  if (!base || !key) throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
  await rest("paramin_shop_daily?on_conflict=day,shop", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
  if (process.argv.includes("--keep-history")) return;
  const cutoff = new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10);
  for (const t of ["paramin_impressions_daily", "paramin_search_daily", "paramin_shop_daily"]) await rest(`${t}?day=lt.${cutoff}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  console.log("Relevé enregistré.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
