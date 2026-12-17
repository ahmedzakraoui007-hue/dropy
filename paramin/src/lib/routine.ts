"use server";
import {quote,compareRoutine} from "./routine-price";
import {getShop} from "./catalog";
import {getShopSettings} from "./shop-settings";
export async function routineDetails(raw:string,zone?:string){
 const result=compareRoutine(raw,zone,await getShopSettings());
 if(!result)return null;
 return {...result,parcels:result.parcels.map(p=>({...p,shop:getShop(p.shop)?.name??p.shop}))};
}
export async function routineQuote(raw:string,zone?:string){return quote(raw,zone,await getShopSettings())}
