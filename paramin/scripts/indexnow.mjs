import { readFile } from "node:fs/promises";

const KEY = "480fa1772b62edf46200f1bf8ba1513f";
const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

if (!site || process.env.NEXT_PUBLIC_NOINDEX === "1") {
  console.log("IndexNow ignoré : site non indexable ou NEXT_PUBLIC_SITE_URL absent.");
  process.exit(0);
}

const catalog = JSON.parse(await readFile(new URL("../data/catalog.json", import.meta.url), "utf8"));
const host = new URL(site).host;
const urls = [
  site + "/",
  site + "/ar",
  ...catalog.products
    .filter((p) => p.shopsCount >= 2)
    .sort((a, b) => b.inStockCount - a.inStockCount)
    .flatMap((p) => [`${site}/produit/${p.slug}`, `${site}/ar/produit/${p.slug}`]),
];

for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
    signal: AbortSignal.timeout(30000),
  });
  console.log(`IndexNow : ${Math.min(10000, urls.length - i)} adresses envoyées, réponse ${res.status}`);
}
