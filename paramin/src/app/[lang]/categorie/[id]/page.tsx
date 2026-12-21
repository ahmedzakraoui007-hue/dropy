import { listingSeo } from "@/lib/site";
import { campaigns } from "@/lib/campaign";
import JsonLd from "@/components/JsonLd";
import { abs } from "@/lib/site";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import { guidesForCategory } from "@/content/guides";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import ProductCard from "@/components/ProductCard";
import StatsIntro from "@/components/StatsIntro";
import { BRAND_CAT_MIN, CATEGORY_IDS, categoryCounts, search, stats, everydayDeals } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";
import { categorySeo } from "@/content/seo";

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const vars = (id: string) => ({ count: (categoryCounts()[id] || 0).toLocaleString("fr-FR"), shops: stats().shops, year: new Date().getFullYear() });

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang; id: string }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang, id } = await params;
  const sp = await searchParams;
  const seo = categorySeo[lang][id];
  if (!seo) return {};
  const listing = listingSeo(lang, `/categorie/${id}`, sp, categoryCounts()[id] || 0);
  return {
    title: { absolute: fill(seo.title, vars(id)) + listing.suffix },
    description: fill(seo.description, vars(id)),
    alternates: listing.alternates,
    robots: listing.noindex || id === "autres" ? { index: false, follow: true } : undefined,
    openGraph: { title: fill(seo.title, vars(id)), description: fill(seo.description, vars(id)) },
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang; id: string }>; searchParams: Promise<ListParams> }) {
  const { lang, id } = await params;
  if (!(CATEGORY_IDS as readonly string[]).includes(id)) notFound();
  const sp = await searchParams;
  const { t } = getT(lang);
  const seo = categorySeo[lang][id];
  const v = vars(id);
  const filtered = hasCatalogFilter(sp);
  const deals = filtered ? [] : everydayDeals(4, id);
  const catBrands = search({ category: id, facets: true, perPage: 1 }).facets.brands.filter((b) => b.count >= BRAND_CAT_MIN).slice(0, 24);

  const sponsor = filtered ? null : pickSponsor(await getSponsorships(), "category", id);
  return (
    <>
      {!filtered && seo && <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:t.catNames[id],description:fill(seo.description,v),url:abs(lang,"/categorie/"+id),inLanguage:lang==="ar"?"ar-TN":"fr-TN",isPartOf:{"@id":abs("fr","/#site")}}}/>}
      <Results
        lang={lang}
        basePath={`/categorie/${id}`}
        params={sp}
        fixed={{ category: id }}
        title={seo ? fill(seo.h1, v) : t.catNames[id]}
        schema
        intro={!filtered && <StatsIntro lang={lang} t={t} filter={{ category: id }} lead={seo ? fill(seo.intro, v) : undefined} />}
        between={!filtered && (
          <>
          {campaigns.some(c=>c===id)&&<Link href={lp(lang,"/comparer/"+id+"?livraison=1")} className="mb-3 inline-flex min-h-11 items-center rounded-xl bg-brand-tint px-4 text-sm font-semibold text-brand-deep">{lang==="ar"?"قارن الأسعار مع التوصيل":"Comparer avec les frais de livraison"}</Link>}
          <div className="scrollbar-none mb-4 flex items-center gap-x-3 overflow-x-auto whitespace-nowrap text-sm md:mb-6 md:flex-wrap md:gap-y-1 md:overflow-visible md:whitespace-normal">
          <span className="text-ink-soft">{t.brands} :</span>
          <div className="contents" dir="ltr">
            {catBrands.map((b) => (
              <Link key={b.slug} href={id === "autres" ? `${lp(lang, `/categorie/${id}`)}?brand=${b.slug}` : lp(lang, `/marque/${b.slug}/${id}`)} className="text-brand hover:underline">
                {b.name}
              </Link>
            ))}
          </div>
        </div>
        {sponsor ? (
          <div className="mb-6">
            <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor, id)} placement="category" lang={lang} compact />
          </div>
        ) : null}
        {guidesForCategory(id).length ? (
          <div className="scrollbar-none mb-6 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-sm md:flex-wrap md:overflow-visible md:whitespace-normal">
            <span className="text-ink-soft">{t.seeGuides} :</span>
            {guidesForCategory(id).map((g) => (
              <Link key={g.slug} href={lp(lang, `/guide/${g.slug}`)} className="rounded-full border border-brand/40 bg-brand-tint px-3 py-1 text-brand hover:border-brand">
                {t.guideH1(g[lang].name)}
              </Link>
            ))}
          </div>
        ) : null}
        <Link prefetch={false} href={lp(lang, "/petits-prix") + (campaigns.some(c => c === id) ? "#" + id : "")} className="mb-4 inline-flex items-center py-3 text-sm font-semibold text-brand-deep underline">
          {lang === "ar" ? "اختيارات حتى 50 د.ت في كل الفئات" : "Sélection à 50 DT maximum par catégorie"}
        </Link>
        {deals.length ? (
          <div className="mb-2">
            <p className="mb-3 border-b border-line pb-2 font-semibold">{t.deals}</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {deals.map((p) => (
                <ProductCard key={p.id} p={p} t={t} lang={lang} />
              ))}
            </div>
          </div>
        ) : null}
          </>
        )}
      >
        <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.catNames[id], path: `/categorie/${id}` }]} />
      </Results>
      {seo && !filtered ? <Faq title={t.faqTitle} items={seo.faq.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }))} /> : null}
    </>
  );
}
