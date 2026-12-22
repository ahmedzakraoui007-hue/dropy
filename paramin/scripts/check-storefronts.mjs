import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { shops } from "./shops.mjs";

const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
const { rows } = JSON.parse(await readFile("data/links-check.json", "utf8"));
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const row of rows.filter(r => ["rate-limited", "no-fresh-stock"].includes(r.state))) {
    const shop = shops.find(s => s.id === row.shop);
    if (!shop) continue;
    const product = catalog.products.find(p => p.id === row.id);
    const offer = product?.offers.find(o => o.shop === shop.id);
    const url = new URL(offer?.url ?? shop.url);
    if (url.origin !== new URL(shop.url).origin || url.protocol !== "https:" || url.search || url.username || url.password) continue;
    if (offer && !/^\/products\/[\w-]+\/?$/.test(url.pathname)) continue;
    const page = await browser.newPage({ serviceWorkers: "block" });
    try {
      const response = await page.goto(url.href, { waitUntil: "commit", timeout: 45000 });
      const heading = response?.ok() ? await page.locator("h1").first().innerText({ timeout: 15000 }) : "";
      console.log(shop.id, offer ? "fiche" : "accueil", response?.status(), heading.slice(0, 100), row.state);
      if (!heading.trim() || new URL(page.url()).origin !== url.origin) process.exitCode = 1;
    } catch (error) {
      console.log(shop.id, error.name);
      process.exitCode = 1;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
