import Link from "next/link";
import {getShopSettings} from "@/lib/shop-settings";
import {fmt,getShop,type Product} from "@/lib/catalog";
import {budgetPicks} from "@/lib/budget-picks";
import {lp,type Lang} from "@/lib/site";

export default async function BudgetPicks({items,limit,lang,shop}:{items:Product[];limit:number;lang:Lang;shop?:string}){
  const rows=budgetPicks(items,limit,await getShopSettings(),undefined,shop);
  const ar=lang==="ar";
  return <section className="mt-4 rounded-2xl bg-brand-tint p-4" data-budget-picks="">
    <h2 className="font-semibold text-brand-deep">{ar?"ميزانيتك مع التوصيل":"Votre budget, livraison incluse"} · <bdi>{fmt(limit)} {ar?"د.ت":"DT"}</bdi></h2>
    {rows.length?<div className="mt-2 grid gap-2 md:grid-cols-3">{rows.map(({p,shop,total})=>
      <Link prefetch={false} key={p.id} href={lp(lang,"/produit/"+p.slug+"#offres")} className="flex min-w-0 flex-col justify-between gap-2 rounded-xl bg-paper p-3 text-sm hover:underline">
        <bdi className="break-words">{p.title}</bdi>
        <span className="flex flex-wrap justify-between gap-1 text-brand-deep"><bdi>{getShop(shop)?.name??shop}</bdi><strong dir="ltr">{fmt(total)} {ar?"د.ت":"DT"}</strong></span>
      </Link>)}</div>:null}
    <p className="mt-2 text-xs text-ink-soft">{rows.length?(ar?"من نتائج هذه الصفحة فقط. الأسعار أدناه دون التوصيل.":"Sélection sur cette page pour un article. Les prix ci-dessous sont hors livraison."):(ar?"لا يوجد مجموع توصيل مؤكّد ضمن الميزانية في هذه الصفحة. الأسعار أدناه دون التوصيل.":"Aucun total livré confirmé dans ce budget sur cette page. Les prix ci-dessous sont hors livraison.")}</p>
  </section>
}
