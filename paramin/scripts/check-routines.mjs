import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const base=process.argv[2]||"http://localhost:3276";
const browser=await chromium.launch({channel:"chrome"});
try{
 for(const variant of ["a","b"]){
 const ar=variant==="b",root=base+(ar?"/ar":"");
 const page=await browser.newPage({viewport:{width:ar?360:390,height:844}});
 page.setDefaultTimeout(60000);
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route(/\/api\/(journey|view)|\/go\/|\/script.js/,r=>r.abort());
 await page.addInitScript(v=>{
   sessionStorage.setItem("pm-cart-test",v);
   window.beacons=[];
   Object.defineProperty(navigator,"sendBeacon",{value:(url,b)=>{if(url==="/api/journey")window.beacons.push(JSON.parse(b).k);return true}});
 },variant);
 await page.context().addCookies([{name:"pm_fav",value:"e0986ff7%7Cd89e32e8",url:base}]);
 await page.goto(root+"/favoris",{waitUntil:"domcontentloaded"});
 const button=page.locator("#single-basket button").first();
 await button.scrollIntoViewIfNeeded();
 await page.waitForFunction(v=>window.beacons.includes("cart_"+v),variant);
 assert((await button.innerText()).startsWith(ar?"نقل السلّة إلى":"Acheter chez"));
 await page.route("**/favoris",route=>route.request().method()==="POST"?route.abort():route.continue());
 await button.click();
 const guided=page.locator("#single-basket").getByRole("checkbox");
 await guided.first().check();
 assert.equal(await guided.count(),2);
 assert(await guided.first().isChecked());
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.unroute("**/favoris");
 await page.getByText(ar?"متابعة مجموع السلّة":"Suivre le total de ce panier",{exact:true}).click();
 const select=page.locator("main form select").filter({has:page.locator('option[value="5"]')});
 for(let i=1;i<=5;i++){
   if(i>1)await select.selectOption(String(i));
   await page.locator("main input[name=name]").fill("Routine "+i);
   await page.getByRole("button",{name:ar?"حفظ روتيني":"Enregistrer ma routine",exact:true}).click();
   await page.waitForFunction(n=>JSON.parse(localStorage.getItem("pm-routine-"+n)||"null")?.name==="Routine "+n,i);
 }
 await page.goto(root+"/suivi",{waitUntil:"domcontentloaded"});
 await page.getByRole("heading",{name:"Routine 5",exact:true}).waitFor();
 const entries=page.locator("main section").filter({has:page.locator("h2",{hasText:"Routine "})});
 assert.equal(await entries.count(),5);
 await page.locator('nav a[href="#routine-5"]').waitFor();
 await page.locator('#routine-1 details summary').first().click();
 assert.equal(await page.locator('nav a[href^="#routine-"]').count(),5);
 page.once("dialog",d=>d.accept());
 await entries.nth(2).getByRole("button",{name:ar?"حذف":"Supprimer",exact:true}).click();
 await page.waitForFunction(()=>!localStorage.getItem("pm-routine-3"));
 assert.equal(await entries.count(),4);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log(variant,"5 routines, deletion, exposure OK");
 await page.close();
 }
}finally{await browser.close()}
