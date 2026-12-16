"use server";
import {getProductById} from "./catalog";
import {parseFavs} from "./fav";
import {getShopSettings} from "./shop-settings";
import {basketQuotes,splitBasket} from "./shipping";
import {assess} from "./quality";

export async function routineQuote(raw:string,zone?:string){
 if(typeof raw!=="string"||raw.length>1800)return null;
 const items=parseFavs(raw);
 if(!items.length)return null;
 const area=zone==="tunis"||zone==="other"?zone:undefined;
 const settings=await getShopSettings();
 const products=[];
 for(const item of items){
   const p=getProductById(item.id);
   if(!p)return null;
   const {offers,conflict,unusual}=assess(p,settings);
   if(!offers.length||conflict||unusual)return null;
   products.push({...p,offers,quantity:item.quantity??1});
 }
 const single=basketQuotes(products,settings,area)[0]?.total??null;
 return splitBasket(products,settings,single,area)?.total??single;
}
