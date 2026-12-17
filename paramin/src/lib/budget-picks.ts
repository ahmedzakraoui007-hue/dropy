import type {Product} from "./catalog";
import {assess} from "./quality";
import {delivered,shippingOf,type Area} from "./shipping";
import type {PublicShopSettings} from "./shop-settings";

export function budgetPicks(items:Product[],limit:number,settings:Record<string,PublicShopSettings>,area?:Area,shop?:string){
  const picks=items.flatMap(p=>{
    const {offers,conflict,unusual}=assess(p,settings);
    if(conflict||unusual)return [];
    const best=offers.flatMap(o=>{
      if(shop && shop!==o.shop)return [];
      const {total}=delivered(o.price,shippingOf(o.shop,settings[o.shop],area));
      return total!=null && total<=limit?[{shop:o.shop,total}]:[];
    }).sort((a,b)=>a.total-b.total)[0];
    return best?[{p,...best}]:[];
  });
  return picks.sort((a,b)=>a.total-b.total).slice(0,3);
}
