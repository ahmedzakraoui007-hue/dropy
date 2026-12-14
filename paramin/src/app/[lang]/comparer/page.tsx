import SearchBox from "@/components/SearchBox";
import ProductCard from "@/components/ProductCard";
import { searchLabels } from "@/components/labels";
import { demandProducts } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { getT } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

export const revalidate = 3600;
export const metadata = { robots: {index:false,follow:true} };

export default async function Compare({params}:{params:Promise<{lang:Lang}>}){
  const {lang}=await params;
  const {t}=getT(lang);
  const products=demandProducts(DEMAND,12);
  return <div className="mx-auto max-w-5xl px-4 py-5">
    <section className="rounded-3xl bg-brand-tint p-5 sm:p-8">
      <h1 className="mb-4 text-2xl font-bold tracking-tight text-brand-deep md:text-4xl">{t.heroTitle}</h1>
      <SearchBox lang={lang} labels={searchLabels(t,true)} size="lg"/>
    </section>
    <h2 className="mb-3 mt-6 text-lg font-semibold">{lang==="ar"?"اختار منتج وقارن الأسعار":"Choisissez un produit pour comparer les prix"}</h2>
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">{products.map((p,i)=><li key={p.id}><ProductCard p={p} t={t} lang={lang} priority={i<2}/></li>)}</ul>
  </div>;
}
