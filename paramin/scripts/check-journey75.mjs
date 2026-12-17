import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome"});
try{
 for(const width of [360,390,1366]){
  const ar=width===360;
  const base=(process.argv[2]||"http://localhost:3272")+(ar?"/ar":"");
  const page=await browser.newPage({viewport:{width,height:840}});
  page.setDefaultTimeout(45000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route(/\/api\/(journey|view)|\/go\/|\/script.js/,r=>r.abort());
  await page.addInitScript(()=>{
    if(sessionStorage.getItem("seed75"))return;
    sessionStorage.setItem("seed75","1");
    localStorage.setItem("pm-watch-v1","e0986ff7:200");
    localStorage.setItem("pm-routine-1",JSON.stringify({name:"Matin",list:"e0986ff7%7Cd89e32e8",base:200,due:Date.now()-86400000,days:45}));
    localStorage.setItem("pm-routine-2",JSON.stringify({name:"Soir",list:"d89e32e8",base:140,due:0}));
  });
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(base+"/recherche?page=1&q="+encodeURIComponent(ar?"نحب شامبو في حدود ٨٠ دينار":"budget 80 DT pour un gel nettoyant"),{waitUntil:"domcontentloaded"});
  const picks=page.locator("[data-budget-picks] a");
  await picks.first().waitFor();
  assert(await picks.count()<=3);
  for(const price of await picks.locator("strong").allTextContents())assert(parseFloat(price.replace(",","."))<=80);
  await fit();
  await page.goto(base+"/suivi",{waitUntil:"domcontentloaded"});
  await page.getByRole("heading",{name:ar?"التوفير الممكن":"Mes économies possibles"}).waitFor();
  await page.locator('nav a[href="#routine-2"]').click();
  await page.locator("#routine-1 summary").first().click();
  await page.getByRole("button",{name:/45/}).click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("pm-routine-1")).due>Date.now()+44*86400000);
  await fit();
  await page.evaluate(()=>{
    const row=JSON.parse(localStorage.getItem("pm-routine-1"));
    localStorage.setItem("pm-routine-1",JSON.stringify({...row,due:Date.now()-86400000}));
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.getByRole("button",{name:ar?"بعد أسبوع":"Dans une semaine",exact:true}).click();
  await page.waitForFunction(()=>{
    const row=JSON.parse(localStorage.getItem("pm-routine-1"));
    return row.days===45 && row.due>Date.now()+6*86400000 && row.due<Date.now()+8*86400000;
  });
  assert.deepEqual(errors,[]);
  console.log(width,"budget, watch, comparison, renewal OK");
  await page.close();
 }
}finally{await browser.close()}
