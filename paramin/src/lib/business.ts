import type { Product } from "./catalog";
import { assess } from "./quality";
import type { PublicShopSettings } from "./shop-settings";

export function diagnostic(products:Product[], settings:Record<string,PublicShopSettings>, shop?:string, brand?:string, now=Date.now()){
  let available=0, compared=0, wins=0, close=0, spread=0;
  const stores=new Set<string>();
  for(const p of products){
    if(brand && p.brandSlug!==brand) continue;
    if(shop && !p.offers.some(o=>o.shop===shop)) continue;
    const {offers,conflict,unusual}=assess(p,settings,now);
    if(conflict||unusual) continue;
    const mine=shop?offers.find(o=>o.shop===shop):offers[0];
    if(!mine) continue;
    available++;
    for(const o of offers) stores.add(o.shop);
    if(!offers.some(o=>o.shop!==mine.shop)) continue;
    compared++;
    const gap=Math.round((mine.price-offers[0].price)*1000);
    if(gap===0) wins++;
    else if(gap<=2000) close++;
    spread+=offers[offers.length-1].price-offers[0].price;
  }
  return {available,compared,wins,close,stores:stores.size,spread:compared?spread/compared:null};
}

export function forecast([shops,annual,brands,monthly,variable,fixed,salary,target]:number[]){
  const turnover=shops*annual+brands*monthly*12;
  const costs=(fixed+salary+brands*variable)*12;
  const missing=target+costs-turnover;
  const extra=missing<=0?0:monthly>variable?Math.ceil(missing/(12*(monthly-variable))):null;
  return {turnover,costs,balance:turnover-costs,extra};
}
