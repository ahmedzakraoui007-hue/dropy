import JsonLd from "@/components/JsonLd";
import BrandInsights from "@/components/BrandInsights";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import StatsIntro from "@/components/StatsIntro";
import { brandCategories, brands, stats } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { abs, alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";
import { brandSeo } from "@/content/seo";

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const sp = await searchParams;
  const b = brands().find((x) => x.slug === slug);
  if (!b) return {};
  const v = { brand: b.name, count: b.count, shops: stats().shops, year: new Date().getFullYear() };
  const seo = brandSeo[lang];
  return {
    title: { absolute: getT(lang).t.brandTitle(b.name, v.shops, v.year) },
    description: fill(seo.description, v),
    alternates: alternates(lang, `/marque/${slug}`),
    robots: b.count < 2 || hasCatalogFilter(sp) ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }) {
  const { lang, slug } = await params;
  const b = brands().find((x) => x.slug === slug);
  if (!b) notFound();
  const { t } = getT(lang);
  const sp = await searchParams;
  const cats = brandCategories(slug);
  const v = { brand: b.name, count: b.count, shops: stats().shops, year: new Date().getFullYear() };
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
      intro={<StatsIntro lang={lang} t={t} filter={{ brand: slug }} lead={fill(brandSeo[lang].intro, v)} />}
      between={
        cats.length ? (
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
    {!hasCatalogFilter(sp) && <div className="mx-auto max-w-7xl px-4 py-4">
      <Link prefetch={false} href={lp(lang,"/ajouter-ma-para/diagnostic")+"?brand="+encodeURIComponent(slug)} className="inline-block rounded-xl bg-brand-tint p-4 text-sm font-semibold text-brand-deep">
        {lang==="ar"?"تمثل هذه العلامة؟ اكتشف التوفر وفوارق الأسعار":"Vous représentez cette marque ? Voir sa disponibilité et ses écarts de prix"}
      </Link>
    </div>}
    {hasCatalogFilter(sp) ? null : <BrandInsights slug={slug} name={b.name} lang={lang} t={t} />}
    </>
  );
}
