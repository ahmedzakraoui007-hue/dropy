import {chromium} from "@playwright/test";
import assert from "node:assert/strict";

const site = process.argv[2] || "http://localhost:3285";
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1366,height:900},serviceWorkers:"block"});
  await page.route(/\/api\/(view|sponsor|journey)|\/go\/|analytics|googlesyndication/,r=>r.abort());
  await page.goto(site,{waitUntil:"domcontentloaded"});
  const selector = "section[aria-labelledby=picks] img";
  const first = await page.locator(selector).nth(3).getAttribute("src");
  assert(first);
  let release;
  let blocked=false;
  const wait = new Promise(resolve=>{release=resolve});
  await page.route("**/*",async route=>{
    if(route.request().url()===first){
      blocked=true;
      await wait;
      await route.abort();
    }else await route.fallback();
  });
  try {
    await page.reload({waitUntil:"domcontentloaded"});
    await page.waitForFunction(({selector,first})=>{
      const image = document.querySelectorAll(selector)[3];
      return image && image.src!==first && image.naturalWidth>0;
    },{selector,first},{timeout:25000});
    assert(blocked);
    console.log("Photo de secours chargée sur la quatrième carte");
  } finally { release() }
} finally { await browser.close() }
