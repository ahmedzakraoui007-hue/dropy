import { readFile, writeFile } from "node:fs/promises";
import { gunzipSync, gzipSync } from "node:zlib";

const base = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const storage = (process.env.PARAMIN_STORAGE_URL || (base ? `${base}/storage/v1/object/public/paramin` : "")).replace(/\/$/, "");
const KEEP_DAYS = 400;
const file = new URL("../data/history.json", import.meta.url);

async function previous() {
  if (storage) {
    const res = await fetch(`${storage}/history.json.gz?t=${Date.now()}`, { signal: AbortSignal.timeout(120000) });
    if (res.ok) return JSON.parse(gunzipSync(Buffer.from(await res.arrayBuffer())).toString("utf8"));
    if (res.status !== 404 && res.status !== 400) throw new Error(`Historique introuvable : ${res.status}`);
  }
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return { updated: null, items: {} };
  }
}

async function main() {
  const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
  const hist = await previous();
  const items = hist.items || {};
  for (const [from, to] of Object.entries(catalog.aliases || {})) {
    if (items[from] && !items[to]) items[to] = items[from];
  }
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86400000).toISOString().slice(0, 10);
  const graceCutoff = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
  const live = new Set();
  let changed = 0;
  for (const p of catalog.products) {
    live.add(p.id);
    if (p.minPrice == null || p.inStockCount < 1 || p.minPrice < 0.5) continue;
    const price = Math.round(p.minPrice * 1000) / 1000;
    const list = items[p.id] || [];
    const last = list[list.length - 1];
    if (last && price < last[1] * 0.25 && price < 2) continue;
    if (last && last[0] === day) {
      if (last[1] !== price) {
        last[1] = Math.min(last[1], price);
        changed++;
      }
    } else if (!last || last[1] !== price) {
      list.push([day, price]);
      changed++;
    }
    items[p.id] = list;
  }
  for (const id of Object.keys(items)) {
    const list = items[id];
    if (!live.has(id)) {
      const lastDay = list[list.length - 1]?.[0];
      if (!lastDay || lastDay < graceCutoff) delete items[id];
      continue;
    }
    let i = 0;
    while (i < list.length - 1 && list[i + 1][0] < cutoff) i++;
    if (i) items[id] = list.slice(i);
  }
  const out = { updated: day, since: hist.since || day, items };
  const json = JSON.stringify(out);
  await writeFile(file, json);
  console.log(`Historique : ${Object.keys(items).length} produits, ${changed} prix ajoutés ou modifiés (${(json.length / 1024 / 1024).toFixed(1)} Mo).`);
  if (process.argv.includes("--dry") || !base || !key) return;
  const res = await fetch(`${base}/storage/v1/object/paramin/history.json.gz`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, apikey: key, "Content-Type": "application/gzip", "x-upsert": "true", "cache-control": "max-age=300" },
    body: gzipSync(Buffer.from(json), { level: 9 }),
  });
  if (!res.ok) throw new Error(`Envoi de l'historique impossible : ${res.status} ${await res.text()}`);
  console.log("history.json.gz envoyé.");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
