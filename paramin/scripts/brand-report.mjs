import {createJiti} from "jiti";
import {resolve} from "node:path";
import {writeFile} from "node:fs/promises";

const slug=process.argv[2];
if(!slug||!/^[a-z0-9-]{1,120}$/.test(slug))throw Error("Indiquez une marque, par exemple svr");
const load=createJiti(import.meta.url,{alias:{"@":resolve("src")}});
const {getCatalog,getShop,fmt}=load("../src/lib/catalog.ts");
const {assess}=load("../src/lib/quality.ts");
const {getShopSettings}=load("../src/lib/shop-settings.ts");
const {diagnostic}=load("../src/lib/business.ts");
const c=getCatalog();
const settings=await getShopSettings();
if(!Object.keys(settings).length)throw Error("Paramètres publics non disponibles, export suspendu");
const now=Date.now();
if(slug==="all"){
  const byBrand=new Map();
  for(const product of c.products){
    if(!product.brandSlug||!product.brand)continue;
    if(!byBrand.has(product.brandSlug))byBrand.set(product.brandSlug,[]);
    byBrand.get(product.brandSlug).push(product);
  }
  const list=[];
  for(const [id,group] of byBrand){
    const r=diagnostic(group,settings,undefined,id,now);
    if(r.compared<10)continue;
    list.push([group[0].brand,r.available,r.compared,r.stores,fmt(r.spread),"https://paramini.tn/ajouter-ma-para/diagnostic?brand="+encodeURIComponent(id),c.generatedAt]);
  }
  list.sort((a,b)=>b[2]-a[2]||b[3]-a[3]);
  const rows=[["Marque","Fiches disponibles","Fiches comparables","Boutiques","Écart moyen DT hors livraison","Diagnostic","Date du catalogue UTC"],...list];
  const file="data/marques-comparables.csv";
  await writeFile(file,"\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(";")).join("\r\n"));
  console.log(file,list.length,list.slice(0,6).map(row=>row.slice(0,5)));
  process.exit(0);
}
const products=c.products.filter(p=>p.brandSlug===slug);
const summary=diagnostic(products,settings,undefined,slug,now);
if(!summary.available)throw Error("Aucun produit disponible dans les dernières 72 h");
const rows=[["Marque","Référence","Catégorie","Boutiques en stock","Min DT","Médiane DT","Max DT","Écart DT","Vendeurs au prix minimum","Offres sur Paramini","Date du catalogue UTC"]];
for(const p of products){
  const {offers,conflict,unusual}=assess(p,settings,now);
  if(conflict||unusual)continue;
  if(!offers.length)continue;
  const n=offers.length;
  const min=offers[0].price,max=offers[n-1].price;
  const median=(offers[Math.floor(n/2)].price+offers[Math.floor((n-1)/2)].price)/2;
  rows.push([p.brand,p.title,p.category,n,fmt(min),fmt(median),fmt(max),n>1?fmt(max-min):"",offers.filter(o=>o.price===min).map(o=>getShop(o.shop)?.name??o.shop).join(" / "),"https://paramini.tn/produit/"+p.slug,c.generatedAt]);
}
const escape=v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
const file="data/etude-"+slug+"-"+new Date(now).toISOString().slice(0,10)+".csv";
await writeFile(file,"\uFEFF"+rows.map(row=>row.map(escape).join(";")).join("\r\n"));
console.log(file,summary);
