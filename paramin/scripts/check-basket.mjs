import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = process.argv[2] || "http://localhost:3100";
const slug = process.argv[3] || "svr-sebiaclear-micro-peel-150ml-e0986ff7";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 360, 1366]) {
    const ar = width === 360;
    const root = base + (ar ? "/ar" : "");
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    await page.route("**/*", route => {
      const request = route.request();
      if (request.resourceType() === "image" || /\/(go|api)\//.test(request.url())) return route.abort();
      return route.continue();
    });
    await page.goto(root + "/produit/" + slug);
    await page.getByRole("button", { name: ar ? "زيد للسلّة" : "Ajouter au panier", exact: true }).first().click();
    const remove = page.getByRole("button", { name: ar ? "نحّي من السلّة" : "Retirer du panier", exact: true }).first();
    await remove.waitFor({ state: "attached" });
    await page.goto(root + "/favoris");
    const details = page.locator("details").filter({ has: page.locator("output") }).first();
    await details.locator("summary").click();
    let delayed = 0;
    await page.route("**/favoris*", async route => {
      if (route.request().headers().rsc) {
        delayed++;
        await new Promise(resolve => setTimeout(resolve, 1800));
      }
      await route.continue();
    });
    const plus = details.locator("button").last();
    const start = Date.now();
    await plus.click();
    await details.locator("output").filter({ hasText: /^2$/ }).waitFor({ timeout: 1000 });
    const elapsed = Date.now() - start;
    await plus.click();
    await details.locator("button").first().click();
    await page.waitForFunction(() => document.body.innerText.includes("2 ×"));
    assert.ok(delayed > 0);
    await page.reload();
    await page.waitForFunction(() => document.body.innerText.includes("2 ×"));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await remove.click();
    await details.waitFor({ state: "detached" });
    console.log(width, elapsed + " ms");
    await page.close();
  }
} finally {
  await browser.close();
}
