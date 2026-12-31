import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Carousel from "@/components/Carousel";


import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExample, promos, stats } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import SearchBox from "@/components/SearchBox";
import CategoryIcon from "@/components/CategoryIcon";
import { searchLabels } from "@/components/labels";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";

import Faq from "@/components/Faq";

export const revalidate = 3600;



const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const s = stats();
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };
  return {
    title: { absolute: fill(seo.title, v) },
    description: fill(seo.description, v),
    alternates: alternates(lang, "/"),
    openGraph: { title: fill(seo.title, v), description: fill(seo.description, v), url: lp(lang, "/") },
  };
}

function SectionHead({ id, title, href, more }: { id?: string; title: string; href?: string; more?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-5 gap-y-1 sm:mb-5">
      <h2 id={id} className="pm-display text-[1.7rem] leading-[1.05] sm:text-4xl">{title}</h2>
      {href && (
        <Link prefetch={false} href={href} className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand-deep underline decoration-brand/35 underline-offset-4 hover:decoration-brand">
          {more} <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const ar = lang === "ar";
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const s = stats();
  const [sponsorships,settings]=await Promise.all([getSponsorships(),getShopSettings()]);
  const sponsor = pickSponsor(sponsorships, "home");
  const demand = demandProducts(DEMAND, 4);
  const used = new Set(demand.map((p) => p.id));
  const deals = everydayDeals(12).filter((p) => !used.has(p.id));
  const grid = deals.slice(0, 6);
  grid.forEach((p) => used.add(p.id));
  const promoList = promos(80).filter((x) => !used.has(x.p.id)).slice(0, 10);
  const ex = heroExample();
  const check=ex?assess(ex,settings):null;
  const exStock = check && !check.conflict && !check.unusual ? check.offers : [];
  const cats = categoryCounts();
  const topBrands = brands().slice(0, 18);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <section className="mt-4 grid bg-linen md:grid-cols-[1.1fr_0.9fr]">
        <div className="min-w-0 px-5 py-7 min-[380px]:px-6 sm:px-9 sm:py-12 lg:px-14 lg:py-16">
          <p className="flex items-center gap-2 text-xs font-semibold text-brand-deep sm:text-sm">
            <span className="h-px w-6 bg-brand/50" aria-hidden />
            {ar ? "مقارن أسعار البارافارماسي في تونس" : "Comparateur tunisien de parapharmacies"}
          </p>
          <h1 className="pm-display mt-5 max-w-[12ch] text-[clamp(2.35rem,5.8vw,4.7rem)] leading-[0.98]">
            {ar ? "قارن أسعار منتجات العناية" : <>Comparez les prix <span className="text-brand">de vos soins.</span></>}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft sm:text-base">
            {ar ? "لوّج على منتج وقارن السعر ومصاريف التوصيل عند البائعين." : "Cherchez un produit et comparez son prix et les frais de livraison connus."}
          </p>
          <div className="relative z-10 mt-5 max-w-xl">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <Link prefetch={false} href={lp(lang, "/scanner")} className="hidden min-h-10 items-center gap-1 font-semibold text-brand-deep underline decoration-brand/30 underline-offset-4 hover:decoration-brand sm:inline-flex">
              {t.shortScan}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
            </Link>
            <Link prefetch={false} href={lp(lang, "/paras")} className="inline-flex min-h-10 items-center text-ink-soft hover:text-brand">
              {s.shops} {ar ? "بارافارماسي للمقارنة" : "parapharmacies comparées"}
            </Link>
          </div>
        </div>
        <div className="pm-home-photo relative hidden min-h-[25rem] items-end p-5 md:flex lg:p-7">
          {ex && exStock.length >= 2 && (
            <Link prefetch={false} href={lp(lang, "/produit/" + ex.slug)} className="group w-full max-w-[23rem] border border-white/70 bg-linen p-4 shadow-[0_12px_38px_#142c2426] lg:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-brand-deep">{t.exampleTitle}</p>
                  <p dir="auto" className="mt-1 line-clamp-2 text-sm font-semibold group-hover:underline">{ex.title}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-brand rtl:-scale-x-100" aria-hidden />
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-brand/15 pt-3">
                <bdi className="num text-xl font-semibold text-brand-deep">{fmt(exStock[0].price)} {cur}</bdi>
                <span className="text-xs text-ink-soft">{t.offerCount(exStock.length)}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <BasketReturn lang={lang} />
      <nav aria-label={t.categories} className="mt-5 grid grid-cols-3 gap-px border border-line bg-line sm:mt-6 sm:grid-cols-6">
        {["visage","solaire","cheveux","bebe-maman","complements","corps"].filter(c => cats[c]).map(c => (
          <Link key={c} prefetch={false} href={lp(lang, "/categorie/"+c)} className="flex min-h-16 min-w-0 flex-col items-center justify-center gap-1.5 bg-paper px-1.5 py-2 text-center text-[12px] font-medium leading-tight hover:bg-brand-tint sm:min-h-20 sm:text-sm">
            <CategoryIcon id={c} className="size-[18px] text-brand" />{t.catNames[c]}
          </Link>
        ))}
      </nav>

      {demand.length > 0 && <section className="pt-9 sm:pt-14" aria-labelledby="picks">
        <SectionHead id="picks" title={ar ? "منتجات للمقارنة" : "À comparer"} href={lp(lang, "/recherche")} more={t.seeAll} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
          {demand.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} t={t} priority={i < 2} />)}
        </div>
      </section>}
      <RecentlyViewed lang={lang} />

      <Link prefetch={false} href={lp(lang,"/observatoire")} className="mt-8 flex items-center justify-between gap-3 border-s-4 border-sun bg-brand-deep px-5 py-4 text-white hover:bg-brand sm:px-7">
        <span><strong className="block font-semibold">{ar ? "مرصد الأسعار في تونس" : "Observatoire des prix en Tunisie"}</strong><span className="mt-1 block text-sm text-white/80">{ar ? "مصادر الأسعار وطريقة المقارنة" : "Écarts de prix, date des relevés et méthode"}</span></span>
        <ArrowUpRight className="size-5 shrink-0 text-sun rtl:-scale-x-100" aria-hidden />
      </Link>
      {sponsor && <div className="pt-10">
        <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor)} placement="home" lang={lang} />
      </div>}

      {grid.length > 0 && <section className="mt-10 border-t border-line pt-7 sm:mt-14 sm:pt-9">
        <SectionHead title={t.everydayTitle} href={`${lp(lang, "/recherche")}?sort=economie&compare=1`} more={t.seeAll} />
        <Carousel label={t.everydayTitle} prev={t.prev} next={t.next}>
          {grid.map(p => <ProductCard key={p.id} p={p} t={t} lang={lang} />)}
        </Carousel>
      </section>}

      {promoList.length > 0 && <section className="mt-10 border-t border-line pt-7 sm:mt-14 sm:pt-9">
        <SectionHead title={t.promosHome} href={lp(lang, "/baisses-de-prix")} more={t.seeAll} />
        <Carousel label={t.promosHome} prev={t.prev} next={t.next}>
          {promoList.map(({p}) => <ProductCard key={p.id} p={p} t={t} lang={lang} />)}
        </Carousel>
      </section>}

      <section className="mt-10 bg-linen px-5 py-7 sm:mt-14 sm:px-8">
        <SectionHead title={t.guidesHome} href={lp(lang, "/guides")} more={t.seeAll} />
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.slice(0, 6).map(g => (
            <li key={g.slug} className="border-t border-line">
              <Link prefetch={false} href={lp(lang, "/guide/" + g.slug)} className="flex min-h-14 items-center justify-between gap-3 py-2 text-sm font-medium hover:text-brand">
                <span>{t.guideH1(g[lang].name)}</span><ArrowUpRight className="size-4 shrink-0 text-brand rtl:-scale-x-100" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-10 pt-12 lg:grid-cols-[2fr_1fr]">
        <div>
          <SectionHead title={t.brands} href={lp(lang, "/marques")} more={t.allBrands} />
          <ul className="columns-2 gap-6 text-sm sm:columns-3 md:columns-4" dir="ltr">
            {topBrands.map((b) => (
              <li key={b.slug} className="break-inside-avoid py-1">
                <Link href={lp(lang, `/marque/${b.slug}`)} className="hover:text-brand hover:underline">
                  {b.name}
                </Link>{" "}
                <span className="text-xs text-ink-soft">({b.count})</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHead title={t.shopsBlock} href={lp(lang, "/paras")} more={t.seeAll} />
          <details className="rounded-xl border border-line px-4">
            <summary className="cursor-pointer py-3 font-semibold text-brand-deep">{lang==="ar"?"عرض كل المتاجر":"Afficher les boutiques"} · {shops.length}</summary>
          <ul className="divide-y divide-line text-sm">
            {shops.map((sh) => (
              <li key={sh.id} className="flex items-center justify-between py-1.5">
                <Link href={lp(lang, "/paras/"+sh.id)} className="hover:text-brand hover:underline">
                  {sh.name}
                </Link>
                <span className="text-xs text-ink-soft num">{t.productsCount(sh.offers)}</span>
              </li>
            ))}
          </ul>
          </details>
          <p className="mt-4 rounded-lg border border-line p-4 text-sm">
            {t.paraLine}{" "}
            <Link href={lp(lang, "/ajouter-ma-para")} className="font-medium text-brand hover:underline">
              {t.addPara}
            </Link>
          </p>
        </div>
      </section>

      <section className="pt-12">
        <SectionHead title={t.categories} />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3 md:grid-cols-4">
          {CATEGORY_IDS.filter((c) => cats[c]).map((c) => (
            <li key={c}>
              <Link href={lp(lang, `/categorie/${c}`)} className="hover:text-brand hover:underline">
                {t.catNames[c]}
              </Link>{" "}
              <span className="text-xs text-ink-soft num">({(cats[c] || 0).toLocaleString("fr-FR")})</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 border-t border-line pt-10 mt-12 md:grid-cols-3">
        {seo.blocks.map((b) => (
          <div key={b.h2}>
            <h2 className="font-semibold">{fill(b.h2, v)}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{fill(b.text, v)}</p>
          </div>
        ))}
      </section>
    </div>
    <Faq title={t.faqTitle} items={seo.faq.map((f) => ({ q: fill(f.q, v), a: fill(f.a, v) }))} />
    </>
  );
}
