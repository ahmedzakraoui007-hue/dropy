
import {getProductById} from "./catalog";
import {parseFavs} from "./fav";
import type {PublicShopSettings} from "./shop-settings";
import {basketQuotes,splitBasket} from "./shipping";
import {assess} from "./quality";

export function compareRoutine(raw:string,zone:string|undefined,settings:Record<string,PublicShopSettings>){
 if(typeof raw!=="string"||raw.length>1800)return null;
 const items=parseFavs(raw);
 if(!items.length)return null;
 const area=zone==="tunis"||zone==="other"?zone:undefined;

 const products=[];
 for(const item of items){
   const p=getProductById(item.id);
   if(!p)return null;
   const {offers,conflict,unusual}=assess(p,settings);
   if(!offers.length||conflict||unusual)return null;
   products.push({...p,offers,quantity:item.quantity??1});
 }
 const shop=basketQuotes(products,settings,area)[0];
 const single=shop?.total??null;
 const split=splitBasket(products,settings,single,area);
 const total=split?.total??single;
 if(total==null)return null;
 const parcels=split?.parcels??[shop];
 return {total,single,parcels:parcels.map(q=>({shop:q.shop,total:q.total,ship:q.ship,items:q.lines.map(l=>({title:l.title,quantity:l.quantity}))}))};
}

export function quote(raw:string,zone:string|undefined,settings:Record<string,PublicShopSettings>){
 return compareRoutine(raw,zone,settings)?.total??null;
}
