import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const site=process.argv[2]||"http://localhost:3100";
for(const [old,target] of [["/ar/marque/la-grande-para","/ar/paras/lagrandepara"],["/marque/tunisiepara","/paras/tunisiepara"],["/marque/ml-para-tunisie","/paras/mlpara"]]){
  const r=await fetch(site+old,{redirect:"manual"});
  assert.equal(r.status,308,old);
  const url=new URL(r.headers.get("location"),site);
  assert.equal(url.pathname,target);
  const result=await fetch(site+target);
  assert.equal(result.status,200);
  console.log(old,target,result.status);
}
const browser=await chromium.launch({channel:"chrome"});
try{
  for(const width of [360,390,1366]){
    const p=await browser.newPage({viewport:{width,height:840}});
    const prefix=width===360?"/ar":"";
    await p.route(/\/api\/(view|journey)|\/go\/|\/script.js/,r=>r.abort());
    for(const path of ["/marque/ioma","/guide/gel-nettoyant-visage","/baisses-de-prix"]){
      const route=prefix+path;
      assert((await p.goto(site+route,{waitUntil:"domcontentloaded",timeout:75000})).ok());
      await p.locator("h1").first().waitFor();
      await p.locator("link[rel=canonical]").first().waitFor({state:"attached"});
      assert.equal(new URL(await p.locator("link[rel=canonical]").first().getAttribute("href")).pathname,route);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route);
      const types=await p.locator('script[type="application/ld+json"]').evaluateAll(els=>els.map(e=>JSON.parse(e.textContent)["@type"]));
      if(path.startsWith("/marque"))assert.match(await p.title(),/Prix|الأسعار/);
      else{
        const wa=new URL(await p.locator('a[href^="https://wa.me/?text="]').first().getAttribute("href"));
        const url=new URL(wa.searchParams.get("text").split(" ").pop());
        assert.equal(url.pathname,route);
        assert.equal(url.searchParams.get("utm_content"),"whatsapp");
        if(path.startsWith("/guide"))assert(types.includes("CollectionPage"));
        else assert(types.includes("ItemList"));
      }
      console.log(width,route,types.join(","));
    }
    await p.close();
  }
}finally{await browser.close()}
