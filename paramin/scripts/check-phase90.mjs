import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const origin = process.argv[2] || "http://localhost:3285";
const browser = await chromium.launch({channel:"chrome"});
try {
  for (const [width, prefix] of [[390,""],[360,"/ar"],[1366,""]]) {
    const page = await browser.newPage({viewport:{width,height:844},serviceWorkers:"block"});
    const errors = [];
    page.on("pageerror", e=>errors.push(e.message));
    await page.route(/\/api\/(view|sponsor|journey)|\/go\/|analytics|googlesyndication/,r=>r.abort());
    async function visit(path) {
      const res=await page.goto(origin+prefix+path,{waitUntil:"domcontentloaded",timeout:60000});
      assert(res.ok(),path);
      await page.locator("h1").first().waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path);
    }
    await visit(prefix?"":"/");
    const cards=page.locator('section[aria-labelledby=picks] a[href*="/produit/"]');
    await cards.first().waitFor();
    assert(await cards.count()>=2);
    await page.waitForTimeout(1500);
    const top=await cards.first().evaluate(a=>a.getBoundingClientRect().top);
    assert(top<620,String(top));
    assert(await page.locator("section[aria-labelledby=picks]").evaluate(el=>{
      return [...el.querySelectorAll("span.bg-deal")].every(badge=>{
        const icon=badge.closest("a").parentElement.querySelector("button");
        if(!icon)return false;
        const a=badge.getBoundingClientRect(),b=icon.getBoundingClientRect();
        return a.right<=b.left || a.left>=b.right;
      });
    }));

    console.log(width,"first card",top,"height",await page.evaluate(()=>document.body.scrollHeight));
    await page.screenshot({path:"data/phase90-"+width+".png",timeout:60000});
    if(width===1366){await page.close();continue}
    await visit("/produit/svr-sebiaclear-gel-moussant-200-ml-022dd3c0");
    assert(await page.locator("#best-price a[href^='/go/']").count()>0);
    const summary=await page.locator("[data-price-summary]").innerText();
    const product=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.map(n=>JSON.parse(n.textContent)).find(x=>x["@type"]==="Product"));
    assert(summary.includes(product.offers.lowPrice.replace(".",",")));
    await page.waitForTimeout(1500);
    await page.screenshot({path:"data/phase90-product-"+width+".png",timeout:60000});
    await visit("/guide/bain-de-bouche");
    assert(await page.locator("[data-guide-prices] h3 >> nth=0").evaluate(t=>t.getBoundingClientRect().top<810));
    for(const path of ["/marque/svr","/categorie/visage","/paras/lagrandepara"]){
      await visit(path+"?page=2&utm_source=test");
      const canonical=new URL(await page.locator('link[rel=canonical]').first().getAttribute("href"));
      assert.equal(canonical.origin,"https://paramini.tn");
      assert.equal(canonical.pathname+canonical.search,prefix+path+"?page=2");
      assert.equal(await page.locator('meta[name=robots][content*=noindex]').count(),0);
      assert.equal(await page.locator('link[hreflang][href*="page=2"]').count(),3);
    }
    await visit("/marque/svr?page=2&stock=1");
    assert(await page.locator('meta[name=robots][content*=noindex]').count()>0);
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally { await browser.close() }
