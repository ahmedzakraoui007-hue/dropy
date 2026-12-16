import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({viewport:{width:360,height:800},serviceWorkers:"block"});
  p.setDefaultTimeout(45000);
  await p.route("**/*",r=>/\/api\/(view|journey)|\/go\/|\/script.js/.test(r.request().url())?r.abort():r.continue());
  const go=async path=>{
    assert((await p.goto(process.argv[2]+path,{waitUntil:"domcontentloaded"})).ok());
    if(!path.endsWith("/scanner")) await p.waitForTimeout(800);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await go("/produit/svr-sebiaclear-gel-moussant-200-ml-022dd3c0");
  await p.locator('a[href="#alternatives"]').click();
  assert(await p.locator("#alternatives a").count()>0);
  await p.locator('a[href="#formats"]').click();
  assert.match(await p.locator("#formats").innerText(),/400/);
  await go("/produit/svr-topialyse-huile-lavante-1l-7fbbc584");
  await p.locator('a[href="#low-target"]').click();
  await p.locator("#low-target").click();
  assert(Number(await p.locator("#alert-target").inputValue())>0);
  await go("/");
  await p.getByText(/Comparer les prix de SVR/i).first().waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem("pm-viewed")),null);
  await p.getByRole("button",{name:/Garder mes 5/}).click();
  await p.reload();
  await p.getByText(/Enregistrement actif/).waitFor();
  await p.getByRole("button",{name:"Effacer",exact:true}).first().click();
  assert.equal(await p.evaluate(()=>sessionStorage.getItem("pm-viewed")),null);
  assert.equal(await p.evaluate(()=>localStorage.getItem("pm-viewed")),null);
  console.log("formats, alert threshold, session brand and clear OK");
  let requests=0;
  await p.route("**/api/ean?*",r=>{
    assert(r.request().url().endsWith("code=12345678"));
    return ++requests===1?r.fulfill({status:503}):r.fulfill({json:{slug:null}});
  });
  await go("/ar/scanner");
  await p.fill("#ean","١٢٣٤٥٦٧٨");
  assert.equal(await p.inputValue("#ean"),"12345678");
  await p.locator("form:has(#ean) button").click();
  await p.getByRole("button",{name:"عاود المحاولة"}).click();
  await p.getByText(/12345678/).first().waitFor();
  assert.equal(requests,2);
  console.log("Arabic digits, retry and missing barcode OK");
} finally {await browser.close()}
