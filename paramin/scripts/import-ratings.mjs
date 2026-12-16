import fs from "node:fs";
import { pathToFileURL } from "node:url";

export function validateRatings(rows, catalog) {
  if (!Array.isArray(rows) || !rows.length) throw Error("Export vide");
  const products = new Map(catalog.products.map(p => [p.id,p]));
  const result = Object.create(null);
  for (const row of rows) {
    const {id, shop, ean, average, count, date, authorized} = row;
    const p = products.get(id);
    if (authorized !== true || !p || !/^\d{8,14}$/.test(ean) || p.ean !== ean ||
        !p.offers.some(o => o.shop === shop) || !catalog.shops.some(s => s.id === shop)) throw Error("Autorisation ou produit à vérifier");
    if (!Number.isFinite(average) || average < 1 || average > 5 || !Number.isSafeInteger(count) || count < 1 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0,10) !== date || Date.parse(date) > Date.now()) throw Error("Note ou date invalide");
    const source=new URL(p.offers.find(o=>o.shop===shop).url);
    const root=new URL(catalog.shops.find(s=>s.id===shop).url);
    if(source.protocol!=="https:" || source.hostname.replace(/^www\./,"")!==root.hostname.replace(/^www\./,"") ||
       source.port || source.username || source.password || source.pathname==="/" || source.hash ||
       (row.source!=null && row.source!==source.href)) throw Error("Source non vérifiable");
    const entries = result[id] ??= [];
    if (entries.some(r => r.shop === shop)) throw Error("Doublon");
    entries.push({shop, ean, average, count, date, source:source.href});
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const result = validateRatings(rows, JSON.parse(fs.readFileSync("data/catalog.json","utf8")));
  if (process.argv[3] === "--publish") fs.writeFileSync("src/content/partner-ratings.json", JSON.stringify(result,null,2)+"\n");
  console.log(rows.length, "notes agrégées validées");
}
