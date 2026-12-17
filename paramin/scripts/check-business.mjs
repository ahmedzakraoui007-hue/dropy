import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const base=process.argv[2]||"http://localhost:3272";
const b=await chromium.launch({channel:"chrome"});
try{
  for(const width of [390,360,1366]){
    const p=await b.newPage({viewport:{width,height:844}});
    p.setDefaultTimeout(60000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.route(/\/api\/(journey|view)|\/go\/|\/script.js/,r=>r.abort());
    const root=base+(width===360?"/ar":"")+"/ajouter-ma-para";
    const check=async()=>{
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    };
    const res=await p.goto(root,{waitUntil:"domcontentloaded"});
    assert(res.ok());
    await check();
    await p.locator('main a[href$="/diagnostic"]').first().click();
    for(const [mode,key] of [["shop","parahealth"],["brand","svr"]]){
      if(mode==="brand"){
        await p.goto(root,{waitUntil:"domcontentloaded"});
        await p.locator('main a[href$="/diagnostic?mode=brand"]').first().click();
      }
      const select=p.locator("select[name="+mode+"]");
      await select.selectOption(key);
      await p.locator("main form button").click();
      await p.waitForURL("**/diagnostic?"+mode+"="+key);
      await p.locator("main section h2").waitFor();
      const link=await p.locator('main a[href^="mailto:"]').first().getAttribute("href");
      assert(new URL(link).searchParams.get("subject").toLowerCase().includes(key));
      const preview=p.locator("main details").filter({has:p.locator("summary")}).last();
      await preview.locator("summary").click();
      const items=await preview.locator("li").count();
      assert(items>=2 && items<=4);
      const quote=new URL(await preview.locator('a[href^="mailto:"]').getAttribute("href"));
      assert.equal(quote.searchParams.get("body").split("\n")[1],key);
      assert.equal(quote.searchParams.get("body").split("\n").length,items+4);
      await check();
      console.log(width,mode,await p.locator("main section b").allTextContents());
    }
    assert.deepEqual(errors,[]);
    await p.close();
  }
}finally{await b.close()}
