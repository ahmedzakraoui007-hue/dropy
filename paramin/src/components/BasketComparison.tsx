import Link from "next/link";
import {fmt,fmtSize,getShop,pricePerUnit,type Product} from "@/lib/catalog";
import {getT} from "@/lib/i18n";
import {lp,type Lang} from "@/lib/site";
import {assess} from "@/lib/quality";
import {delivered,shippingOf,type Area} from "@/lib/shipping";
import type {PublicShopSettings} from "@/lib/shop-settings";

export default function BasketComparison({products,lang,area,settings}:{products:Product[];lang:Lang;area?:Area;settings:Record<string,PublicShopSettings>}){
  if(products.length<2)return null;
  const ar=lang==="ar", {t}=getT(lang);
  const money=(n:number)=>fmt(n)+(ar?" د.ت":" DT");
  return <details className="my-3 rounded-2xl border border-line p-3">
    <summary className="cursor-pointer py-2 font-semibold text-brand-deep">{ar?"مقارنة المنتجات جنباً إلى جنب":"Comparer les produits côte à côte"}</summary>
    <p className="mb-3 text-xs text-ink-soft">{ar?"لكل منتج منفرداً، حسب العروض الحديثة.":"Pour un exemplaire acheté seul, selon les offres récentes. Les frais portent sur le vendeur affiché."}</p>
    <div className="grid auto-cols-[minmax(44%,1fr)] grid-flow-col gap-2 overflow-x-auto pb-2 sm:auto-cols-[minmax(210px,1fr)]">
      {products.map(p=>{
        const {offers,unusual}=assess(p,settings);
        const best=offers[0];
        const unit=best && pricePerUnit(p,best.price);
        const total=best && delivered(best.price,shippingOf(best.shop,settings[best.shop],area)).total;
        return <article key={p.id} className="min-w-0 rounded-xl bg-mist p-3 text-sm">
          <Link prefetch={false} className="line-clamp-3 h-[60px] break-words font-semibold underline" href={lp(lang,"/produit/"+p.slug)}>{p.title}</Link>
          <p className="mt-2">{fmtSize(p.size) ?? "—"}</p>
          {best ? <>
            <p className="font-bold text-brand-deep">{money(best.price)}</p>
            <p className="min-h-10">{unit ? money(unit.value)+" "+t.perUnit[unit.unit] : "—"}</p>
            <p className="truncate">{getShop(best.shop)?.name ?? best.shop}</p>
            <p className="mt-2 border-t border-line pt-2">{ar?"مع التوصيل":"Avec livraison"}</p>
            <p className="font-semibold">{total==null ? (ar?"غير مؤكد":"À confirmer") : money(total)}</p>
            {unusual && <p>{t.checkPrice}</p>}
          </> : <p>{ar?"لا عرض حديث":"Aucune offre récente"}</p>}
        </article>;
      })}
    </div>
  </details>;
}
