import assert from "node:assert/strict";
const site=process.argv[2] || "http://localhost:3272";
async function xml(path){
  const r=await fetch(site+path);
  assert.equal(r.status,200,path);
  assert.match(r.headers.get("content-type"),/xml/);
  const body=await r.text();
  assert(!body.includes("undefined"));
  return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
}
const maps=await xml("/sitemap.xml");
assert(maps.length>1);
const seen=new Set();
for(const path of maps){
  assert.match(path,/^\/sitemap-\d+\.xml$/);
  const pages=await xml(path);
  assert(pages.length>0);
  for(const page of pages){
    assert(!seen.has(page),page);
    seen.add(page);
  }
}
for(const page of ["/paras/lagrandepara","/ar/paras/tunisiepara","/marque/svr"])assert(seen.has(page),page);
console.log(maps.length,"sitemaps",seen.size,"unique pages");
for(const path of ["/marque/killpoux/cheveux","/ar/marque/ml-para-tunisie/cheveux","/marque/dermaceutic/complements","/produit/vendome-calm-v-eau-micellaire-3en1-400ml-30448300"]){
  const r=await fetch(site+path);
  assert(r.ok,path);
  const html=await r.text();
  assert(!html.includes("NEXT_HTTP_ERROR_FALLBACK;404"),path);
  console.log(path,r.status,new URL(r.url).pathname);
}
