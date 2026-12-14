import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.argv[2] || "http://localhost:3100";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [390, 360, 1366]) {
    const ar = width === 360,
      u = base + (ar ? "/ar" : ""),
      p = await b.newPage({ viewport: { width, height: 840 } });
    p.setDefaultTimeout(90000);
    await p.addInitScript(() => {
      window.events = [];
      Object.defineProperty(navigator, "sendBeacon", {
        value: (url, data) => {
          if (url === "/api/journey") window.events.push(JSON.parse(data));
          return true;
        },
      });
    });
    p.on("requestfailed", (r) => {
      if (r.url().includes("ocr-v1")) console.log("failed", r.url());
    });
    p.on("pageerror", (e) => console.log("error", e.message.slice(0, 100)));
    await p.route("**/*", (r) =>
      r.request().resourceType() === "image" || /\/api\/(view|journey)|\/go\/|\/script.js/.test(r.request().url())
        ? r.abort()
        : r.continue(),
    );
    const go = async (path) => {
      assert(
        (await p.goto(u + path, { waitUntil: "domcontentloaded" })).ok(),
        path,
      );
      await p.waitForTimeout(800);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow",
      );
    };
    await go((ar ? "" : "/") + "?utm_source=facebook&utm_campaign=qa");
    assert(
      p.url().includes("/comparer?utm_source=facebook&utm_campaign=qa"),
      p.url(),
    );
    await go((ar ? "" : "/") + "?fbclid=qa");
    assert(p.url().includes("/comparer?fbclid=qa"));
    const chooser = p.locator("main button[aria-pressed]").nth(1);
    await chooser.click();
    assert.equal(await chooser.getAttribute("aria-pressed"), "true");
    const expand = p.locator("main li button[aria-expanded]").first();
    await expand.click();
    const rows = p
      .locator("main li")
      .first()
      .locator('div[id^=shops] a[href^="/go/"]');
    const events = await p.evaluate(() => window.events);
    const compare = events.find(e => e.k === "compare");
    assert(compare?.m);
    for (const k of ["shipping", "expand"]) assert(events.some(e => e.k === k && e.v === compare.v && e.m));
    const prices = await rows.locator(":scope > bdi").allTextContents();
    assert.equal(prices.length,await rows.count());
    for (let i=0;i<prices.length;i++) {
      const breakdown = await rows.nth(i).locator("span bdi").allTextContents();
      if(!breakdown.length) continue;
      const amount=(v)=>Math.round(1000*parseFloat(v.replace(",",".")));
      const [price,fee]=breakdown[0].split(" + ").map(amount);
      assert.equal(price+fee,amount(prices[i]));
    }
    assert(prices.length > 0);
    const nums = prices.map((t) => parseFloat(t.replace(",", ".")));
    assert.deepEqual(
      nums,
      nums.slice().sort((a, b) => a - b),
    );
    await p.locator("main button[aria-pressed]").first().click();
    const basket = p.locator("main li button[aria-pressed]").first();
    await basket.click();
    await p.locator('main a[href$="/favoris"]').first().waitFor();
    assert.equal(await basket.getAttribute("aria-pressed"), "true");
    assert(
      (await p
        .locator("main li")
        .filter({ hasText: /DT livré|بالتوصيل/ })
        .count()) > 0,
    );
    await basket.click();
    assert.equal(await basket.getAttribute("aria-pressed"), "false");
    await p.locator("main button[aria-pressed]").first().waitFor();
    const links = p.locator('main li a[href^="/go/"]');
    assert((await links.count()) > 0, "missing offers");
    assert.equal(await links.first().getAttribute("target"), "_blank");
    await p
      .context()
      .addCookies([
        { url: base, name: "pm_fav", value: "4464e24d%7C4d23bab3" },
      ]);
    await go("/favoris");
    const ticks = p.locator("main input[type=checkbox]");
    assert.equal(await ticks.count(), 2);
    await ticks.first().check();
    await p.reload({ waitUntil: "domcontentloaded" });
    await p.locator("main input:checked").first().waitFor();
    assert(await ticks.first().isChecked());
    await ticks.nth(1).check();
    assert.equal(await p.locator("main input:checked").count(), 2);

    await p.close();
    console.log(width, "OK");
  }
} finally {
  await b.close();
}
