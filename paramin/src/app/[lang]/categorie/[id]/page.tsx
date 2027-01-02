import { Suspense } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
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
import TypeStrip from "@/components/TypeStrip";
import { typeLink } from "@/lib/type-links";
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

async function CategorySponsor({ id, lang }: { id: string; lang: Lang }) {
  const sponsor = pickSponsor(await getSponsorships(), "category", id);
  if (!sponsor) return null;
  return <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor, id)} placement="category" lang={lang} compact />;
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
  const ar = lang === "ar";
  const guides = filtered ? [] : guidesForCategory(id);
  const types = guides.flatMap((g) => typeLink(g.slug, lang) ?? []);
  const catBrands = filtered ? [] : search({ category: id, facets: true, perPage: 1 }).facets.brands.filter((b) => b.count >= BRAND_CAT_MIN).slice(0, 24);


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
        shortcuts={!filtered && (
          <div className="space-y-2">
          {types.length > 0 && <TypeStrip items={types} label={t.subAisles} />}
          <div className="flex flex-wrap gap-x-5 text-sm font-semibold text-brand-deep">
            {campaigns.some(c => c === id) && (
              <Link prefetch={false} href={lp(lang, "/comparer/" + id + "?livraison=1")}
                className="inline-flex min-h-11 items-center gap-1.5 underline decoration-brand/35 underline-offset-4">
                {ar ? "قارن مع التوصيل" : "Comparer avec la livraison"} <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Link>
            )}
            {catBrands.length > 0 && (
              <a href="#marques-du-rayon" className="inline-flex min-h-11 items-center gap-1.5 underline decoration-brand/35 underline-offset-4">
                {ar ? "ماركات القسم" : "Marques du rayon"} <ArrowDown className="size-4" aria-hidden />
              </a>
            )}
          </div>
          </div>
        )}
        after={!filtered && (
          <div className="space-y-8">
            {catBrands.length > 0 && (
              <section id="marques-du-rayon" className="scroll-mt-36 border-t border-line pt-5 sm:scroll-mt-44">
                <h2 className="pm-display text-3xl">{ar ? "ماركات القسم" : "Marques du rayon"}</h2>
                <ul className="mt-3 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-4">
                  {catBrands.map(b => (
                    <li key={b.slug} className="border-b border-line">
                      <Link prefetch={false} href={id === "autres" ? lp(lang, "/categorie/" + id) + "?brand=" + encodeURIComponent(b.slug) : lp(lang, "/marque/" + b.slug + "/" + id)}
                        className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm hover:text-brand hover:underline">
                        <bdi>{b.name}</bdi><ArrowUpRight className="size-4 shrink-0 text-brand rtl:-scale-x-100" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Suspense fallback={null}><CategorySponsor id={id} lang={lang} /></Suspense>
            {deals.length > 0 && (
              <section className="border-t border-line pt-5">
                <h2 className="pm-display mb-4 text-3xl">{t.deals}</h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {deals.map(p => <ProductCard key={p.id} p={p} t={t} lang={lang} />)}
                </div>
              </section>
            )}
            <section className="bg-linen px-4 py-5 sm:px-6">
              <h2 className="pm-display text-3xl">{t.guidesNav}</h2>
              <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                {guides.map(g => (
                  <li key={g.slug} className="border-t border-line">
                    <Link prefetch={false} href={lp(lang, "/guide/" + g.slug)} className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm hover:text-brand hover:underline">
                      {t.guideH1(g[lang].name)}<ArrowUpRight className="size-4 shrink-0 text-brand rtl:-scale-x-100" aria-hidden />
                    </Link>
                  </li>
                ))}
                <li className="border-t border-line">
                  <Link prefetch={false} href={lp(lang, "/petits-prix") + (campaigns.some(c => c === id) ? "#" + id : "")}
                    className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm hover:text-brand hover:underline">
                    {ar ? "اختيارات حتى 50 د.ت" : "Sélection à 50 DT maximum"}<ArrowUpRight className="size-4 shrink-0 text-brand rtl:-scale-x-100" aria-hidden />
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        )}
      >
        <Breadcrumbs lang={lang} prefetch={false} items={[{ name: t.home, path: "/" }, { name: t.catNames[id], path: `/categorie/${id}` }]} />
      </Results>
      {seo && !filtered ? <Faq title={t.faqTitle} items={seo.faq.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }))} /> : null}
    </>
  );
}
