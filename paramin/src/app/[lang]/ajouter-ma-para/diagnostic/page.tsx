import {selectCampaign,shopPriceFor} from "@/lib/sponsors";
import Link from "next/link";
import {activeShops,brands,fmt,getCatalog} from "@/lib/catalog";
import {getShopSettings} from "@/lib/shop-settings";
import {diagnostic} from "@/lib/business";
import {CONTACT_EMAIL,lp,type Lang} from "@/lib/site";
import {fmtDate} from "@/lib/i18n";

export const metadata={robots:{index:false,follow:true}};
export default async function Page({params,searchParams}:{params:Promise<{lang:Lang}>;searchParams:Promise<{brand?:string;shop?:string;mode?:string}>}){
  const {lang}=await params;
  const sp=await searchParams;
  const ar=lang==="ar", t=(fr:string,arabic:string)=>ar?arabic:fr;
  const mode=sp.mode==="brand" || sp.brand!==undefined;
  const list=mode?brands().map(b=>({id:b.slug,name:b.name})):activeShops();
  const selected=list.find(x=>x.id===(mode?sp.brand:sp.shop));
  const root=lp(lang,"/ajouter-ma-para");
  const c=getCatalog();
  const settings=selected?await getShopSettings():{};
  const preview=selected?selectCampaign(c.products,settings,{brand_slug:mode?selected.id:null,shop:mode?null:selected.id,product_ids:[]},4):[];
  const r=selected?diagnostic(c.products,settings,mode?undefined:selected.id,mode?selected.id:undefined):null;
  const title=mode?t("Où ma marque est-elle disponible ?","أين تتوفر علامتي؟"):t("Comment se situent mes prix ?","كيف تتموقع أسعاري؟");
  const labels=mode?[t("Références en stock","منتجات متوفرة"),t("Boutiques avec stock","متاجر لديها مخزون"),t("Références comparables","منتجات قابلة للمقارنة"),t("Écart moyen min–max","متوسط الفارق بين أدنى وأعلى سعر")]:[t("Références en stock","منتجات متوفرة"),t("Comparables","قابلة للمقارنة"),t("Meilleur prix, égalités incluses","أفضل سعر بما فيه التعادل"),t("Entre 1 millime et 2 DT du meilleur prix","بفارق مليم إلى دينارين")];
  const values=r?(mode?[r.available,r.stores,r.compared,r.spread==null?"—":fmt(r.spread)+" DT"]:[r.available,r.compared,r.wins,r.close]):[];
  const action=mode?t("Demander une étude sur devis","طلب عرض لدراسة السوق"):t("Revendiquer cette boutique","طلب إدارة المتجر");
  const subject=action+" · "+(selected?.name??"Paramini");
  const body=mode?t("Marque, catégories, fréquence souhaitée et société représentée","العلامة والفئات والدورية والشركة"):t("Nom, fonction et adresse professionnelle liée à la boutique","الاسم والصفة والبريد المهني المرتبط بالمتجر");
  return <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
    <Link className="font-medium text-brand" href={root}>{t("Toutes les offres professionnelles","كل العروض المهنية")}</Link>
    <h1 className="text-3xl font-bold">{title}</h1>
    <form action={root+"/diagnostic"} className="flex flex-wrap gap-2">
      <select aria-label={title} required key={selected?.id} defaultValue={selected?.id??""} name={mode?"brand":"shop"} className="min-h-12 min-w-0 max-w-full flex-auto rounded-xl border border-line bg-paper p-3">
        <option value="">{mode?t("Choisir une marque","اختر علامة"):t("Choisir une boutique","اختر متجراً")}</option>
        {list.sort((a,b)=>a.name.localeCompare(b.name,"fr")).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
      <button className="min-h-12 rounded-xl bg-brand px-5 font-semibold text-white">{t("Voir le diagnostic","عرض التحليل")}</button>
    </form>
    {selected&&r&&<section className="space-y-4 rounded-3xl bg-[#103f35] p-5 text-white">
      <h2 className="text-xl font-semibold" dir="auto">{selected.name}</h2>
      {r.available?<div className="grid grid-cols-2 gap-3">{labels.map((label,i)=><div className="rounded-2xl bg-white/10 p-3" key={i}><b className="block text-xl md:text-3xl" dir="ltr">{values[i]}</b><span className="text-sm">{label}</span></div>)}</div>:<p>{t("Aucun relevé récent en stock.","لا توجد عروض حديثة متوفرة.")}</p>}
      <p className="text-sm">{t("Catalogue du","بيانات")} {fmtDate(c.generatedAt,lang)} · {t("Offres publiques en stock relevées sous 72 h, hors livraison. Comparaison à partir de deux boutiques par référence. Les anomalies détectées sont exclues. La couverture se limite à Paramini.","عروض عامة متوفرة خلال 72 ساعة دون التوصيل. المقارنة تبدأ من متجرين لكل منتج وتقتصر على باراميني مع استبعاد العروض المشكوك فيها.")}</p>
    </section>}
    <p>{mode?t("Étude sur devis pour marques et distributeurs. Choisissez les références et la fréquence du rapport de disponibilité et d’écarts de prix. Les données de trafic privées restent confidentielles.","دراسة حسب الطلب للعلامات والموزعين. حدد المنتجات ودورية تقارير التوفر وفوارق الأسعار. بيانات الزيارات الخاصة تبقى سرية."):t("Utilisez votre adresse professionnelle. Notre équipe vérifie que vous représentez la boutique avant de donner accès aux données privées. Aucun plugin requis pour suivre les clics.","استعمل بريدك المهني. نتحقق من صفتك قبل إتاحة البيانات الخاصة. متابعة النقرات لا تتطلب إضافة.")}</p>
    {(mode||selected)&&<a className="inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-white" href={"mailto:"+CONTACT_EMAIL+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(subject+"\n"+body+"\n")}>{action}</a>}
    {selected && <details className="rounded-2xl border border-line p-4">
      <summary className="cursor-pointer font-semibold text-brand-deep">{t("Prévisualiser une campagne sponsorisée","معاينة حملة ممولة")}</summary>
      <p className="mt-3 text-sm text-ink-soft">{t("Simulation sans publication. Deux offres comparables minimum par produit. Le classement par prix reste indépendant. Le bilan distingue les affichages visibles et les clics sur les fiches.","معاينة دون نشر. عرضان قابلان للمقارنة على الأقل لكل منتج. يبقى الترتيب حسب السعر مستقلاً. يميّز التقرير بين الظهور المرئي والنقرات على المنتجات.")}</p>
      {preview.length<2 ? <p className="mt-3">{t("Moins de deux produits éligibles actuellement.","أقل من منتجين مؤهلين حاليًا.")}</p> : <>
        <ul className="my-4 divide-y divide-line">{preview.map(p=><li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
          <Link href={lp(lang,"/produit/"+p.slug)} prefetch={false} dir="auto" className="min-w-0 break-words hover:underline">{p.title}</Link>
          <span className="shrink-0 font-semibold" dir="ltr">{fmt(mode?p.minPrice:shopPriceFor(p,selected.id))} DT</span>
        </li>)}</ul>
        <p className="mb-3 text-xs text-ink-soft">{mode?t("Prix minimum observé hors livraison.","أدنى سعر دون التوصيل."):t("Prix boutique hors livraison, au plus 3 % au-dessus du minimum observé.","سعر المتجر دون التوصيل، لا يتجاوز أدنى سعر بأكثر من 3٪.")}</p>
        <a className="inline-block rounded-xl bg-brand px-4 py-3 font-semibold text-white" href={"mailto:"+CONTACT_EMAIL+"?subject="+encodeURIComponent(t("Devis campagne sponsorisée","طلب عرض حملة ممولة")+" · "+selected.name)+"&body="+encodeURIComponent([selected.name,selected.id,...preview.map(p=>p.title+" ("+p.id+")"),t("Période et budget souhaités","الفترة والميزانية"),t("Société et contact professionnel","الشركة وبيانات الاتصال")].join("\n"))}>{t("Demander un devis par e-mail","طلب عرض بالبريد")}</a>
      </>}
    </details>}
    <p className="text-sm">{t("Contact par email","التواصل بالبريد")} · {CONTACT_EMAIL}</p>
    <Link className="block text-brand underline" href={root+"/diagnostic"+(mode?"":"?mode=brand")}>{mode?t("Je gère une boutique","أدير متجراً"):t("Je représente une marque","أمثل علامة")}</Link>
  </div>;
}
