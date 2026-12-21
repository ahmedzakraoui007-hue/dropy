import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
const site = process.argv[2] || "http://localhost:3285";
try {
  for (const [path, width, clear] of [["/", 1366, "Effacer l’historique"], ["/ar", 360, "مسح السجل"]]) {
    const page = await browser.newPage({ viewport: {width, height: 820}, serviceWorkers: "block" });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route(/\/api\/(view|journey|sponsor)|\/go\/|\/script.js/, r => r.abort());
    await page.addInitScript(() => localStorage.setItem("paramin:recent", JSON.stringify([{}, null, "Gel", "gel", "شامبو"])));
    let resume;
    const gate = new Promise(resolve=>{resume=resolve});
    await page.route(/\/_next\/static\/.*\.js(?:\?|$)/,async route=>{
      await gate;
      await route.continue();
    });
    await page.goto(site + path, {waitUntil:"commit"});
    const input = page.locator('input[name=q]:visible').last();
    try {
      await input.fill("gel");
      assert.equal(await input.evaluate(el=>el.form.getAttribute("action")),path==="/" ? "/recherche" : "/ar/recherche");
    } finally {
      resume();
    }
    await page.locator('[role=listbox]:visible [role=option]').first().waitFor();
    await input.fill("");
    await page.getByRole("button", {name:clear}).waitFor();
    assert.equal(await page.locator('[role=listbox]:visible [role=option]').count(), 2);
    await page.getByRole("button", {name:clear}).click();
    assert.equal(await page.evaluate(() => localStorage.getItem("paramin:recent")), null);
    assert.equal(await page.locator('[role=listbox]:visible').count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
    console.log(path, width, "OK");
    await page.close();
  }
} finally {
  await browser.close();
}
