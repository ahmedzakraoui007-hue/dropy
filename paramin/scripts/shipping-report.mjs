import {shops} from "./shops.mjs";
import {htmlShops} from "./shops-html.mjs";
import {readFile, writeFile, mkdir, rename} from "node:fs/promises";
import {pathToFileURL} from "node:url";

const amount = String.raw`(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:dt|tnd|dinars?|د\.?\s*ت|دينار)(?![a-z])`;
const feePattern = new RegExp(String.raw`(?:(?:frais|tarif|coût)\s+(?:de |d['’])?(?:livraison|expédition)|livraison(?: standard| à domicile)?|livraison est au tarif de|les tarifs : standard|مصاريف التوصيل)\s*(?:(?:sont |est )?(?:fixés? )?(?:à|de|:|بـ?)\s*){0,3}` + amount,"giu");
const freePattern = new RegExp(String.raw`(?:livraison (?:gratuite|offerte)|port offert|التوصيل مجاني)\s*(?:dès|à partir de|pour (?:tout )?achat de|ابتداء من|من)\s*` + amount,"giu");

export function analyze(pages) {
  const fees=new Set(), thresholds=new Set(), sources=[];
  let regional=false, checkout=false;
  for(const {url,text=""} of pages) {
    const clean=text.replace(/\s+/g," ").replace(/(\d+(?:[.,]\d+)?\s*(?:DT|TND)) livraison offerte dès (\d+(?:[.,]\d+)?\s*(?:DT|TND)) cadeaux? offerts? dès/giu,"livraison offerte dès $1. Cadeau offert dès $2").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));
    const area=/grand tunis.{0,30}autres régions|grand tunis.{0,350}livraison est au tarif.{0,220}reste du territoire tunisien/i.test(clean) || /(?:frais|tarifs?|livraison).{0,90}(?:selon|varient|dépend).{0,40}(?:région|zone|ville|gouvernorat|poids|destination)/i.test(clean.replace(/délais?[^.?!]{0,100}/gi,""));
    const cart=/(?:livraison|frais|expédition).{0,130}(?:dans votre panier|avant (?:la )?validation|avant l.{0,4}enregistrement|au moment de la commande)/i.test(clean);
    const zones=clean.match(/Grand Tunis (\d+(?:[.,]\d+)?) DT Autres régions (\d+(?:[.,]\d+)?) DT/i);
    if(zones) for(const x of zones.slice(1)) fees.add(Number(x.replace(",",".")));
    regional ||= area;
    checkout ||= cart;
    let found=area||cart;
    for(const [pattern,set,min,max] of [[feePattern,fees,0.001,39.999],[freePattern,thresholds,20,2000]]){
      for(const match of clean.matchAll(pattern)){
        const n=Number(match[1].replace(",","."));
        if(n>=min && n<=max){set.add(n); found=true}
      }
    }
    if(found) sources.push(url);
  }
  const state=regional?"regional":fees.size>1||thresholds.size>1?"conflict":fees.size?"candidate":checkout?"checkout":thresholds.size?"threshold":pages.some(p=>p.status===200)?"unknown":"unavailable";
  return {state,fees:[...fees],thresholds:[...thresholds],sources,checks:pages.map(({url,status})=>({url,status}))};
}

export async function collect(shop){
  const root=new URL(shop.url);
  const allowed=u=>u.protocol==="https:" && !u.username && !u.password && !u.port && u.hostname.replace(/^www\./,"")===root.hostname.replace(/^www\./,"");
  const pages=[], queue=new Set([root.href]);
  if(shop.id==="mypharmacy")queue.add(new URL("/conditions-de-livraison/",root).href);
  for(const url of queue){
    if(pages.length>=5) break;
    let current=new URL(url);
    try{
      const signal=AbortSignal.timeout(22000);
      for(let i=0;i<4;i++){
        if(!allowed(current)) throw Error();
        const res=await fetch(current,{signal,redirect:"manual",headers:{"User-Agent":"Paramini/1.0 (+https://paramini.tn/a-propos)"}});
        if([301,302,303,307,308].includes(res.status)&&res.headers.has("location")){
          await res.body?.cancel();
          current=new URL(res.headers.get("location"),current);
          if(i===3)throw Error();
          continue;
        }
        const page={url:current.href,status:res.status};
        pages.push(page);
        if(!res.ok || !res.headers.get("content-type")?.includes("html")){await res.body?.cancel(); break}
        let size=0;
        const chunks=[];
        for await(const chunk of res.body){
          size+=chunk.length;
          if(size>6000000)break;
          chunks.push(chunk);
        }
        const html=Buffer.concat(chunks).toString().replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi," ");
        if(pages.length===1)for(const a of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)){
          if(!/livraison|shipping|expedition|conditions-generales|faq|\/cgv|delivery|conditions-dutilisation/i.test(a[1])||/produit|product|category|cart|logout|add-to/i.test(a[1]))continue;
          let u;
          try{u=new URL(a[1],current)}catch{continue}
          if(allowed(u)&&!u.search && queue.size<5)queue.add(u.href);
        }
        page.text=html.replace(/<[^>]+>|&nbsp;|&#160;/g," ").replace(/&egrave;/g,"è").replace(/&agrave;/g,"à").replace(/&eacute;/g,"é");
        break;
      }
    }catch{pages.push({url,status:0})}
  }
  return {id:shop.id,...analyze(pages)};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const todo=[...shops,...htmlShops], rows=[];
  async function worker(){
    while(todo.length)rows.push(await collect(todo.shift()));
  }
  await Promise.all(Array.from({length:4},worker));
  rows.sort((a,b)=>a.id.localeCompare(b.id));
  await mkdir("data",{recursive:true});
  const report={checked:new Date().toISOString(),rows};
  await writeFile("data/shipping-report.json",JSON.stringify(report,null,2));
  if(process.argv.includes("--catalog") && rows.some(row=>row.state!=="unavailable")){
    const catalog=JSON.parse(await readFile("data/catalog.json","utf8"));
    catalog.shippingReport=report;
    await writeFile("data/catalog.next.json",JSON.stringify(catalog));
    await rename("data/catalog.next.json","data/catalog.json");
  }
  for(const row of rows) console.log(row.id,row.state,row.fees.join(","),row.thresholds.join(","));
  if(!rows.some(r=>r.state!=="unavailable"))process.exitCode=1;
}
