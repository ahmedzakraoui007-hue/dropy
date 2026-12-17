import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const browser = await chromium.launch({channel:"chrome"});
const base = process.argv[2] || "http://localhost:3297";
try {
  for (const [width,lang,mode] of [[360,"/ar","allow"],[1366,"","allow"],[320,"","refuse"],[390,"","blocked"],[390,"","unfilled"],[390,"","outside"]]) {
    const page = await browser.newPage({viewport:{width,height:780}});
    let ads = 0, regions = 0;
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    await page.route("**/api/guide-region", route=>{
      regions++;
      return route.fulfill({json:{eligible:mode !== "outside"}});
    });
    await page.route(/googlesyndication\.com/, route=>{
      ads++;
      return mode === "blocked" ? route.abort() : route.fulfill({contentType:"application/javascript",body:
        'window.adsbygoogle={push(){document.querySelector("ins.adsbygoogle").dataset.adStatus="'+(mode==="unfilled"?"unfilled":"filled")+'"}}'});
    });
    const visit = async path=>{
      const response = await page.goto(base+lang+path,{waitUntil:"domcontentloaded"});
      assert.equal(response.status(),200);
      await page.locator("main").first().evaluate(el=>el.scrollIntoView({block:"end",behavior:"instant"}));
    };
    await page.route("**/api/sponsor",r=>r.fulfill({status:204}));
    await visit("/guides");
    assert.equal(await page.locator('meta[name="google-adsense-account"]').first().getAttribute("content"),"ca-pub-7100526837240580");
    const accept = page.getByRole("button",{name:lang?"قبول":"Accepter",exact:true});
    if(mode==="outside"){
      await page.waitForTimeout(1400);
      assert.equal(regions,1);
      assert.equal(await accept.count(),0);
    } else {
      await accept.waitFor({timeout:15000});
      assert.equal(ads,0);
      if(mode==="refuse") await page.getByRole("button",{name:"Refuser",exact:true}).click();
      else await accept.click();
      if(mode==="allow"){
        const unit=page.locator('ins[data-ad-status="filled"][data-ad-slot="5408167827"]');
        await unit.waitFor({timeout:8000});
        assert.equal((await unit.boundingBox()).height,width===1366?90:100);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        await Promise.all([page.waitForEvent("domcontentloaded"),page.getByRole("button",{name:lang?"سحب موافقتي":"Retirer mon accord"}).click()]);
      }
      await page.waitForTimeout(600);
      assert.equal(await page.locator("ins.adsbygoogle").count(),0);
    }
    assert.equal(ads,["outside","refuse"].includes(mode)?0:1);
    if(mode==="allow"){
      const count=regions;
      for(const path of ["/recherche?q=gel","/favoris","/guide/creme-solaire-enfant"]){
        await visit(path);
        await page.waitForTimeout(450);
        assert.equal(await page.locator("script[src*=googlesyndication]").count(),0);
      }
      assert.equal(regions,count);
    }
    assert.deepEqual(errors,[]);
    console.log(width,mode,"OK");
    await page.close();
  }
} finally { await browser.close(); }
