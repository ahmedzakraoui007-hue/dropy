import { listingSeo } from "@/lib/site";
import { guidesForProduct } from "@/content/guides";
import JsonLd from "@/components/JsonLd";
import BrandUnavailable from "@/components/BrandUnavailable";
import BrandInsights from "@/components/BrandInsights";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import StatsIntro from "@/components/StatsIntro";
import { getCatalog, brandCategories, brands, brandAvailability, fmt } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { brandTitle } from "@/lib/seo-title";
import { abs, alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";
function brandSummary(name:string,v:ReturnType<typeof brandAvailability>,ar:boolean){
  if(!v.count)return ar?name+" غير متوفر توّا في البارات التونسية اللي نقارنو بيناتها. خلّي إيميلك ونعلموك كيف يرجع.":name+" est en rupture dans les parapharmacies comparées en Tunisie. Laissez votre e-mail pour être prévenu du retour en stock.";
  const price = v.min == null ? "" : fmt(v.min);
  return ar
    ? name + " في تونس" + (price ? " ابتداءً من " + price + " د.ت" : "") + ". قارن " + v.count + " منتج متوفر لدى " + v.shops + " بارافارماسي. تثبّت من الحجم ومصاريف التوصيل."
    : name + " en Tunisie" + (price ? " dès " + price + " DT" : "") + ". " + v.count + (v.count === 1 ? " produit disponible" : " produits disponibles") + " chez " + v.shops + (v.shops === 1 ? " parapharmacie." : " parapharmacies.") + " Comparez les formats et les frais de livraison.";
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const sp = await searchParams;
  const b = brands().find((x) => x.slug === slug);
  if (!b) return {};
  const v = brandAvailability(slug);
  const ar=lang==="ar";
  const title=brandTitle(b.name,v,v.min==null?null:fmt(v.min),ar);
  const description=brandSummary(b.name,v,ar);
  const listing = listingSeo(lang, `/marque/${slug}`, sp, b.count);
  return {
    title:{absolute:title + listing.suffix},
    description,
    openGraph:{title:title+listing.suffix,description,url:abs(lang,listing.url)},
    alternates: listing.alternates,
    robots: b.count < 2 || listing.noindex ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }) {
  const { lang, slug } = await params;
  const b = brands().find((x) => x.slug === slug);
  if (!b) notFound();
  const { t } = getT(lang);
  const sp = await searchParams;
  const cats = brandCategories(slug);
  const counts = new Map<ReturnType<typeof guidesForProduct>[number], number>();
  if (!hasCatalogFilter(sp)) {
    for (const product of getCatalog().products) {
      if (product.brandSlug !== slug || product.inStockCount < 2) continue;
      for (const guide of guidesForProduct(product)) counts.set(guide, (counts.get(guide) ?? 0) + 1);
    }
  }
  const related = [...counts].sort((a,b) => b[1]-a[1]).slice(0,3);
  const v = brandAvailability(slug);
  return (
    <>
    {!hasCatalogFilter(sp) && <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:b.name,url:abs(lang,"/marque/"+slug),about:{"@type":"Brand",name:b.name}}} />}
    <Results
      lang={lang}
      basePath={`/marque/${slug}`}
      params={sp}
      fixed={{ brand: slug }}
      title={b.name}
      schema
      intro={<StatsIntro lang={lang} t={t} filter={{ brand: slug }} lead={brandSummary(b.name,v,lang==="ar")} />}
      between={
        !v.count && !hasCatalogFilter(sp) ? <BrandUnavailable slug={slug} name={b.name} lang={lang} t={t} /> : cats.length ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-ink-soft">{t.byCategory} :</span>
            {cats.map(([c, n]) => (
              <Link key={c} href={lp(lang, `/marque/${slug}/${c}`)} className="text-brand hover:underline">
                {t.catNames[c]} ({n})
              </Link>
            ))}
          </p>
        ) : null
      }
    >
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.allBrands, path: "/marques" }, { name: b.name, path: `/marque/${slug}` }]} />
    </Results>
    {related.length > 0 && <nav aria-label={t.guidesNav} className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pt-5 text-sm">
      <strong>{t.guidesNav}</strong>
      {related.map(([guide])=><Link key={guide.slug} prefetch={false} className="rounded-full border border-line px-3 py-2 text-brand-deep hover:border-brand" href={lp(lang,"/guide/"+guide.slug)}>{guide[lang].name}</Link>)}
    </nav>}
    {!hasCatalogFilter(sp) && <div className="mx-auto max-w-7xl px-4 py-4">
      <Link prefetch={false} href={lp(lang,"/ajouter-ma-para/diagnostic")+"?brand="+encodeURIComponent(slug)} className="inline-block rounded-xl bg-brand-tint p-4 text-sm font-semibold text-brand-deep">
        {lang==="ar"?"تمثل هذه العلامة؟ اكتشف التوفر وفوارق الأسعار":"Vous représentez cette marque ? Voir sa disponibilité et ses écarts de prix"}
      </Link>
    </div>}
    {hasCatalogFilter(sp) ? null : <BrandInsights slug={slug} name={b.name} lang={lang} t={t} />}
    </>
  );
}
