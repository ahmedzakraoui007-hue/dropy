import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const base=process.argv[2]||"http://localhost:3301";
const browser=await chromium.launch({channel:"chrome"});
try {
  const xml=await (await fetch(base+"/sitemap/0.xml")).text();
  for(const prefix of ["","/ar"]){
    const page=await browser.newPage({viewport:{width:prefix?360:1366,height:840}});
    const hits=[];
    let regions=0;
    await page.route(/\/api\/(journey|view)|\/go\/|\/script.js|googlesyndication/,r=>r.abort());
    await page.route("**/api/guide-region",r=>{regions++;return r.fulfill({json:{eligible:false}})});
    await page.route("**/api/sponsor",r=>{hits.push(r.request().postDataJSON());return r.fulfill({status:204})});
    const visit=async path=>{
      const r=await page.goto(base+prefix+path,{waitUntil:"domcontentloaded"});
      assert.equal(r.status(),200,path);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path);
    };
    await visit("/guides");
    const data=await page.locator('script[type="application/ld+json"]').evaluateAll(els=>els.map(e=>JSON.parse(e.textContent)));
    const links=data.find(d=>d["@type"]==="CollectionPage").mainEntity.itemListElement;
    for(const slug of ["mousse-nettoyante-visage","bain-de-bouche","apres-shampoing","brosse-a-dents-manuelle"]){
      const path="/guide/"+slug;
      assert(xml.includes(prefix+path+"</loc>"));
      assert(links.some(l=>new URL(l.url).pathname===prefix+path));
      await visit(path);
      assert.equal(new URL(await page.locator('link[rel="canonical"]').first().getAttribute("href")).pathname,prefix+path);
      assert(await page.locator("main tbody tr").count()>=2);
    }
    await visit("/marque/svr");
    assert(await page.locator("main nav a[href*='/guide/']").count()>0);
    console.log(prefix||"fr","sitemap, structured data, guides, brand links OK");
    if(!prefix){
      await visit("/guide/creme-solaire-visage");
      const sponsor=page.locator('section[aria-label^="Sponsorisé"]');
      if(await sponsor.count()){
        await page.waitForTimeout(1300);
        assert.equal(hits.length,0);
        await sponsor.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
        await page.waitForTimeout(1600);
        assert.equal(hits.length,1);
        assert.equal(hits[0].placement,"guide");
        await page.locator("main").first().evaluate(el=>el.scrollIntoView({block:"end",behavior:"instant"}));
        await page.waitForTimeout(500);
        assert.equal(regions,0);
        assert.equal(hits.length,1);
        console.log("Visible sponsor, no AdSense duplication OK");
      }
    }
    await page.close();
  }
} finally {await browser.close()}
