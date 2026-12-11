import { access, readFile } from "node:fs/promises";

const base = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const dry = process.argv.includes("--dry");
const prevFile = new URL("../data/catalog-prev.json", import.meta.url);
const nextFile = new URL("../data/catalog.json", import.meta.url);
const MAX_CHANGES = 25000;
const KEEP_DAYS = 120;

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

const round = (n) => Math.round(n * 1000) / 1000;

function diff(prev, next) {
  const before = new Map();
  for (const p of prev.products) for (const o of p.offers) before.set(`${o.shop}|${o.url}`, o);
  const rows = [];
  for (const p of next.products) {
    for (const o of p.offers) {
      const old = before.get(`${o.shop}|${o.url}`);
      if (!old) continue;
      const stockChanged = Boolean(old.inStock) !== Boolean(o.inStock);
      const delta = Math.abs(o.price - old.price);
      const priceChanged = delta >= 0.1 && delta / Math.max(old.price, 0.001) >= 0.01;
      if (!stockChanged && !priceChanged) continue;
      rows.push({
        product_id: p.id,
        title: String(p.title || "").slice(0, 300),
        shop: o.shop,
        old_price: round(old.price),
        new_price: round(o.price),
        old_in_stock: Boolean(old.inStock),
        new_in_stock: Boolean(o.inStock),
        also_sold_by: p.offers.filter((x) => x.inStock && x.shop !== o.shop).map((x) => x.shop),
      });
    }
  }
  return rows;
}

async function rest(path, init) {
  const res = await fetch(`${base}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal", ...(init?.headers || {}) },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`${init?.method || "GET"} ${path} : ${res.status} ${await res.text()}`);
}

async function main() {
  if (!(await exists(prevFile))) return console.log("Pas de catalogue précédent : aucun changement à enregistrer.");
  const prev = JSON.parse(await readFile(prevFile, "utf8"));
  const next = JSON.parse(await readFile(nextFile, "utf8"));
  const rows = diff(prev, next);
  const drops = rows.filter((r) => r.new_in_stock && r.old_in_stock && r.new_price < r.old_price).length;
  const rises = rows.filter((r) => r.new_in_stock && r.old_in_stock && r.new_price > r.old_price).length;
  const stock = rows.filter((r) => r.old_in_stock !== r.new_in_stock).length;
  console.log(`${rows.length} changements : ${drops} baisses, ${rises} hausses, ${stock} changements de stock.`);
  if (rows.length > MAX_CHANGES) return console.log(`Plus de ${MAX_CHANGES} changements : probablement une erreur de lecture, rien n'est enregistré.`);
  if (dry || !rows.length) return;
  if (!base || !key) throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
  for (let i = 0; i < rows.length; i += 1000) await rest("paramin_price_changes", { method: "POST", body: JSON.stringify(rows.slice(i, i + 1000)) });
  if (process.argv.includes("--keep-history")) return;
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString();
  await rest(`paramin_price_changes?changed_at=lt.${encodeURIComponent(cutoff)}`, { method: "DELETE" });
  console.log("Changements enregistrés.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
