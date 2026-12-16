import { norm, type Product } from "./catalog";
import { assess, volume } from "./quality";
import type { PublicShopSettings } from "./shop-settings";

const groups = new WeakMap<Product[],Map<string,Product[]>>();

export function comparisonKey(p:Pick<Product,"category"|"title"|"brandSlug">){
  const ml=volume(p.title);
  if(!ml || !p.brandSlug || /[%+]/.test(p.title)) return null;
  const title=norm(p.title);
  if(/\b(bebe|enfant|junior|kids|spf|solaire|teinte|traitant|medicamenteux|intime|antiseptique|recharge|offert|travel|testeur|anti|acne|atopique|eczema|mg|hydroalcoolique)\b/.test(title))return null;
  const kind=title.match(/\b(gel douche|gel nettoyant|gel moussant|eau micellaire|huile lavante|lait corporel|creme mains|savon liquide)\b/);
  if(!kind || /\d/.test(title.replace(/\b\d+\s*(ml|cl|l)\b/,"")))return null;
  const traits=title.match(/\b(visage|corps|mains|yeux|sensibles?|grasses?|seches?|mixtes?|normales?|purifiant|hydratant|parfum|bio|surgras|exfoliant|demaquillant)\b/g);
  return [p.category,kind[1],ml,...(traits??[]).sort()].join("|");
}

export function alternatives(p:Product,products:Product[],settings:Record<string,PublicShopSettings>,price:number|undefined){
  const key=comparisonKey(p);
  if(!key || !price)return [];
  const now=Date.now();
  const source=assess(p,settings,now);
  if(source.unusual || source.conflict || source.offers[0]?.price!==price)return [];
  let index=groups.get(products);
  if(!index){
    index=new Map();
    for(const item of products){
      const k=comparisonKey(item);
      if(!k)continue;
      const list=index.get(k);
      if(list)list.push(item);
      else index.set(k,[item]);
    }
    groups.set(products,index);
  }
  const rows=(index.get(key)??[]).flatMap(item=>{
    if(item.brandSlug===p.brandSlug || item.inStockCount<2)return [];
    const {offers,conflict,unusual}=assess(item,settings,now);
    if(conflict || unusual || offers.length<2 || offers[0].price>=price)return [];
    return [{item,price:offers[0].price}];
  }).sort((a,b)=>a.price-b.price);
  return rows.filter((row,i)=>rows.findIndex(r=>r.item.brandSlug===row.item.brandSlug)===i).slice(0,3);
}
