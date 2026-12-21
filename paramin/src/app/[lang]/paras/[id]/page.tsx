import { listingSeo } from "@/lib/site";
import { notFound } from "next/navigation";
import Link from "next/link";
import { activeShops, fmt, search } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";
import { getShopSettings } from "@/lib/shop-settings";
import { shippingOf } from "@/lib/shipping";
import { shopDescription } from "@/lib/seo-title";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";

type Props = {params: Promise<{lang: Lang; id: string}>; searchParams: Promise<ListParams>};

function profile(id: string, lang: Lang) {
  const shop = activeShops().find(s => s.id === id);
  if (!shop) notFound();
  const path = "/paras/" + id;
  const title = shop.name + (lang === "ar" ? " | الأسعار والتوصيل مقارنة" : " : prix et livraison comparés");
  const description = lang === "ar"
    ? "تصفّح منتجات " + shop.name + " وقارن أسعارها مع بقية المتاجر في تونس. آخر تحديث " + fmtDate(shop.crawledAt, lang)
    : "Retrouvez les produits de " + shop.name + " et comparez leurs prix avec les autres parapharmacies en Tunisie. Relevé du " + fmtDate(shop.crawledAt, lang) + ".";
  return {shop, path, title, description};
}

export async function generateMetadata({params, searchParams}: Props) {
  const {id, lang} = await params;
  const {shop, title, path} = profile(id, lang);
  const settings = (await getShopSettings())[id];
  const {fee, freeFrom} = shippingOf(id, settings);
  const sp = await searchParams;
  const total = sp.page ? search({shop:id, excluded:new Set(settings?.excluded_products ?? [])}).total : shop.offers;
  const listing = listingSeo(lang, path, sp, total);
  const description = shopDescription(shop.name, {
    products: shop.offers, others: activeShops().length - 1,
    fee: fee ? fmt(fee) : null, freeFrom: freeFrom ? fmt(freeFrom) : null, date: fmtDate(shop.crawledAt, lang)
  }, lang === "ar");
  return {title: title + listing.suffix, description, alternates: listing.alternates,
    robots: listing.noindex ? {index:false, follow:true} : undefined};
}

export default async function Page({params, searchParams}: Props) {
  const {id, lang} = await params;
  const {shop, path, title, description} = profile(id, lang);
  const sp = await searchParams;
  const settings = (await getShopSettings())[id];
  const {fee, freeFrom} = shippingOf(id, settings);
  const {t} = getT(lang);
  const ar = lang === "ar";
  const popular = !hasCatalogFilter(sp) ? search({shop:id, facets:true, perPage:1, excluded:new Set(settings?.excluded_products ?? [])}).facets.brands.slice(0,6) : [];
  const currency = ar ? " د.ت" : " DT";
  return (
    <Results lang={lang} params={sp} fixed={{shop:id}} excluded={settings?.excluded_products ?? []}
      basePath={path} title={shop.name} schema={!hasCatalogFilter(sp)}
      between={<div className="rounded-2xl bg-brand-tint p-4 text-sm">
        <p>{description}</p>
        <p className="mt-2 font-semibold text-brand-deep">
          {id==="tunisiepara" && fee==null ? (ar ? "تونس الكبرى 2,900 د.ت · بقية المناطق 4,400 د.ت" : "Grand Tunis 2,900 DT · Autres régions 4,400 DT") : id==="parashop" && fee==null ? (ar ? "تونس الكبرى 2,900 د.ت · بقية المناطق 6,900 د.ت" : "Grand Tunis 2,900 DT · Autres régions 6,900 DT") : fee == null ? (ar ? "مصاريف التوصيل عند البائع" : "Livraison à confirmer chez le vendeur") :
            (ar ? "التوصيل " : "Livraison ") + fmt(fee) + currency}
          {freeFrom != null && (id==="tunisiepara" && settings?.free_shipping_from==null ? (ar ? " · مجانية فوق " : " · offerte au-delà de ") : (ar ? " · مجانية ابتداء من " : " · offerte dès ")) + fmt(freeFrom) + currency}
        </p>
        {!!popular.length && <nav className="my-3 flex flex-wrap gap-2" aria-label={ar ? "الماركات" : "Marques"}>
          {popular.map(b => <Link prefetch={false} key={b.slug} className="rounded-full bg-paper px-3 py-2 font-semibold hover:underline" href={lp(lang, path) + "?brand=" + b.slug}>{b.name} ({b.count})</Link>)}
        </nav>}
        <Link className="mt-2 inline-block underline" href={lp(lang,"/paras")}>{t.shopsTitle}</Link>
        <Link prefetch={false} className="ms-3 inline-block py-3 font-semibold text-brand-deep underline" href={lp(lang,"/ajouter-ma-para/diagnostic")+"?shop="+encodeURIComponent(id)}>{ar?"تدير هذا المتجر؟ اكتشف تحليلك المجاني":"Vous gérez cette boutique ? Voir le diagnostic gratuit"}</Link>
      </div>}>
      <Breadcrumbs lang={lang} items={[{name:t.home,path:"/"},{name:t.shopsTitle,path:"/paras"},{name:shop.name,path}]} />
      {!hasCatalogFilter(sp) && <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:title,description,url:abs(lang,path),about:{"@type":"OnlineStore",name:shop.name,url:shop.url}}} />}
    </Results>
  );
}
