import { notFound } from "next/navigation";
import Link from "next/link";
import { activeShops, fmt } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";
import { getShopSettings } from "@/lib/shop-settings";
import { shippingOf } from "@/lib/shipping";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";

type Props = {params: Promise<{lang: Lang; id: string}>; searchParams: Promise<ListParams>};

function profile(id: string, lang: Lang) {
  const shop = activeShops().find(s => s.id === id);
  if (!shop) notFound();
  const path = "/paras/" + id;
  const title = shop.name + (lang === "ar" ? " | أسعار ومنتجات في تونس" : " | Prix et produits en Tunisie");
  const description = lang === "ar"
    ? "تصفّح منتجات " + shop.name + " وقارن أسعارها مع بقية المتاجر في تونس. آخر تحديث " + fmtDate(shop.crawledAt, lang)
    : "Retrouvez les produits de " + shop.name + " et comparez leurs prix avec les autres parapharmacies en Tunisie. Relevé du " + fmtDate(shop.crawledAt, lang) + ".";
  return {shop, path, title, description};
}

export async function generateMetadata({params, searchParams}: Props) {
  const {id, lang} = await params;
  const {title, description, path} = profile(id, lang);
  return {title, description, alternates: alternates(lang, path),
    robots: hasCatalogFilter(await searchParams) ? {index:false, follow:true} : undefined};
}

export default async function Page({params, searchParams}: Props) {
  const {id, lang} = await params;
  const {shop, path, title, description} = profile(id, lang);
  const sp = await searchParams;
  const settings = (await getShopSettings())[id];
  const {fee, freeFrom} = shippingOf(id, settings);
  const {t} = getT(lang);
  const ar = lang === "ar";
  const currency = ar ? " د.ت" : " DT";
  return (
    <Results lang={lang} params={sp} fixed={{shop:id}} excluded={settings?.excluded_products ?? []}
      basePath={path} title={shop.name} schema={!hasCatalogFilter(sp)}
      between={<div className="rounded-2xl bg-brand-tint p-4 text-sm">
        <p>{description}</p>
        <p className="mt-2 font-semibold text-brand-deep">
          {fee == null ? (ar ? "مصاريف التوصيل عند البائع" : "Livraison à confirmer chez le vendeur") :
            (ar ? "التوصيل " : "Livraison ") + fmt(fee) + currency}
          {freeFrom != null && (ar ? " · مجانية ابتداء من " : " · offerte dès ") + fmt(freeFrom) + currency}
        </p>
        <Link className="mt-2 inline-block underline" href={lp(lang,"/paras")}>{t.shopsTitle}</Link>
      </div>}>
      <Breadcrumbs lang={lang} items={[{name:t.home,path:"/"},{name:t.shopsTitle,path:"/paras"},{name:shop.name,path}]} />
      {!hasCatalogFilter(sp) && <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:title,description,url:abs(lang,path),about:{"@type":"OnlineStore",name:shop.name,url:shop.url}}} />}
    </Results>
  );
}
