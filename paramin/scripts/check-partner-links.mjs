import {readFile,writeFile} from "node:fs/promises";
import {shops} from "./shops.mjs";
import {htmlShops} from "./shops-html.mjs";

const dir=process.argv[2]||"data";
const catalog=JSON.parse(await readFile(dir+"/catalog.json","utf8"));
const queue=[...new Map([...shops,...htmlShops].map(s=>[s.id,s])).values()];
const day=Math.floor(Date.now()/86400000);
const rows=[];
async function sample(shop){
  const host=new URL(shop.url).hostname.replace(/^www\./,"");
  const offers=[];
  for(const p of catalog.products){
    const o=p.offers.find(o=>o.shop===shop.id&&o.inStock&&Date.now()-Date.parse(o.checkedAt)<72*3600000);
    if(o)offers.push({id:p.id,url:o.url});
  }
  const selected=offers[day%offers.length];
  const row={shop:shop.id,id:selected?.id,stock:offers.length,state:"no-fresh-stock"};
  rows.push(row);
  if(!selected)return;
  try{
    let url=new URL(selected.url);
    const signal=AbortSignal.timeout(12000);
    for(let i=0;i<4;i++){
      if(url.protocol!=="https:"||url.hostname.replace(/^www\./,"")!==host||url.port||url.username||url.password||url.search||url.pathname==="/"||/add-to-cart|checkout|logout/i.test(url.pathname)){row.state="review";return}
      const response=await fetch(url,{signal,redirect:"manual",headers:{"User-Agent":"Paramini/1.0 (+https://paramini.tn/a-propos)"}});
      row.status=response.status;
      await response.body?.cancel();
      if(response.status>=300&&response.status<400&&response.headers.has("location")){
        url=new URL(response.headers.get("location"),url);
        continue;
      }
      row.state=[404,410].includes(response.status)?"missing":response.ok?"reachable":"unconfirmed";
      return;
    }
    row.state="review";
  }catch{row.state="unconfirmed"}
}
async function run(){while(queue.length)await sample(queue.shift())}
await Promise.all(Array.from({length:4},run));
await writeFile(dir+"/links-check.json",JSON.stringify({checked:new Date().toISOString(),rows},null,2));
for(const r of rows)if(r.state!=="reachable")console.log("::warning::",r.shop,r.id,r.status,r.state);
console.log(rows.length,"boutiques examinées,",rows.filter(r=>r.state==="reachable").length,"fiches accessibles");
