import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import Carousel from "@/components/Carousel";
import HeroStage from "@/components/HeroStage";
import ProductImage from "@/components/ProductImage";

import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExamples, promos, search, stats } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import SearchBox from "@/components/SearchBox";
import { searchLabels } from "@/components/labels";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";

import Faq from "@/components/Faq";

export const revalidate = 3600;



const AISLE_COLOR: Record<string, string> = {
  visage: "bg-[#ffc9c2]",
  solaire: "bg-[#ffd91a]",
  cheveux: "bg-[#cdbcff]",
  "bebe-maman": "bg-[#a9dcff]",
  complements: "bg-[#ffb067]",
  corps: "bg-[#9fe3bf]",
};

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
      <h2 id={id} className="pm-display text-[1.6rem] leading-[1.1] sm:text-[2.1rem]">{title}</h2>
      {href && (
        <Link prefetch={false} href={href} className="inline-flex min-h-9 items-center text-sm font-semibold text-brand underline underline-offset-4 hover:text-brand-deep">
          {more}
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
  const stage = heroExamples(12).flatMap((p) => {
    const check = assess(p, settings);
    if (check.conflict || check.unusual || check.offers.length < 4) return [];
    const offers = check.offers.map((o) => ({ shop: o.shop, name: getShop(o.shop)?.name ?? o.shop, price: o.price })).sort((a, b) => a.price - b.price);
    return [{ id: p.id, href: lp(lang, "/produit/" + p.slug), title: p.title, brand: p.brand ?? "", images: p.images.slice(0, 4), offers, gap: t.exampleSave(fmt(offers[offers.length - 1].price - offers[0].price)), compare: t.offerCount(offers.length) }];
  }).slice(0, 5);
  const cats = categoryCounts();
  const aisles = ["visage", "solaire", "cheveux", "bebe-maman", "complements", "corps"].filter((c) => cats[c]).map((id) => ({
    id,
    item: search({ category: id, perPage: 40, onlyCompared: true }).items.find((p) => p.images.length > 1 && p.inStockCount > 1 && (id !== "bebe-maman" || /b[ée]b[ée]|baby|mustela|biberon|enfant/i.test(p.title))),
  }));
  const topBrands = brands().slice(0, 24);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <section className="bg-brand text-white">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-7 sm:px-6 sm:pb-9 sm:pt-11">
        <h1 className="pm-display text-[clamp(2.35rem,7.1vw,5.9rem)] leading-[0.98]">
          {ar ? "قارن أسعار البارافارماسي في تونس" : "Comparez les prix des parapharmacies"}
        </h1>
        <div className="mt-5 grid items-center gap-x-10 gap-y-4 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <p className="max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            {ar ? `نفس المنتج، ${s.shops} بارافارماسي. شوف شكون يبيع أرخص قبل ما تشري.` : `Le même produit, ${s.shops} parapharmacies tunisiennes. Voyez qui le vend le moins cher avant d’acheter.`}
          </p>
          <div id="hero-search" className="relative z-10 min-w-0 text-ink">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
          </div>
        </div>
      </div>
    </section>
    {stage.length > 0 && (
      <section aria-label={t.exampleTitle} className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <HeroStage items={stage} ar={ar} />
        </div>
      </section>
    )}
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <BasketReturn lang={lang} />
      <nav aria-label={t.categories} className="grid grid-cols-2 gap-2.5 pt-8 sm:gap-4 sm:pt-12 lg:grid-cols-3">
        {aisles.map(({ id, item }) => (
          <Link key={id} prefetch={false} href={lp(lang, "/categorie/" + id)} className={`group flex flex-col justify-between gap-3 p-2.5 sm:p-3 lg:h-56 lg:flex-row ${AISLE_COLOR[id]}`}>
            <span className="min-w-0 px-1 pt-1 sm:px-3 sm:pt-3">
              <span className="pm-display block text-[1.2rem] leading-[1.05] sm:text-[1.65rem]">{t.catNames[id]}</span>
              <span className="mt-1.5 block text-[13px] sm:text-[15px]">{t.productsCount(cats[id])}</span>
            </span>
            {item && <span className="h-28 shrink-0 overflow-hidden bg-paper p-3 sm:h-44 lg:h-full lg:w-[40%]">
              <ProductImage images={item.images} alt="" className="size-full object-contain transition-transform duration-300 motion-safe:group-hover:scale-110" />
            </span>}
          </Link>
        ))}
      </nav>
      <div className="mt-3 flex flex-wrap gap-x-7 text-[15px] font-semibold text-brand sm:mt-4">
        {([["/petits-prix", ar ? "حتى 50 د.ت" : "Tout à moins de 50 DT"], ["/baisses-de-prix", t.dropsNav], ["/scanner", ar ? "امسح الرمز الشريطي" : "Scanner un code-barres"]] as const).map(([href, name]) => (
          <Link key={href} prefetch={false} href={lp(lang, href)} className="inline-flex min-h-11 items-center underline underline-offset-4">{name}</Link>
        ))}
      </div>

      {demand.length > 0 && <section className="pt-9 sm:pt-14" aria-labelledby="picks">
        <SectionHead id="picks" title={ar ? "منتجات للمقارنة" : "À comparer"} href={lp(lang, "/recherche")} more={t.seeAll} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-7">
          {demand.map((p, i) => <ProductCard key={p.id} p={p} lang={lang} t={t} priority={i < 2} />)}
        </div>
      </section>}
      <RecentlyViewed lang={lang} />

      {sponsor && <div className="pt-10">
        <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor)} placement="home" lang={lang} />
      </div>}

      {grid.length > 0 && <section className="pt-12 sm:pt-16">
        <SectionHead title={t.everydayTitle} href={`${lp(lang, "/recherche")}?sort=economie&compare=1`} more={t.seeAll} />
        <Carousel label={t.everydayTitle} prev={t.prev} next={t.next}>
          {grid.map(p => <ProductCard key={p.id} p={p} t={t} lang={lang} />)}
        </Carousel>
      </section>}

      {promoList.length > 0 && <section className="pt-12 sm:pt-16">
        <SectionHead title={t.promosHome} href={lp(lang, "/baisses-de-prix")} more={t.seeAll} />
        <Carousel label={t.promosHome} prev={t.prev} next={t.next}>
          {promoList.map(({p}) => <ProductCard key={p.id} p={p} t={t} lang={lang} />)}
        </Carousel>
      </section>}

      <section className="pt-14 sm:pt-20">
        <SectionHead title={t.brands} href={lp(lang, "/marques")} more={t.allBrands} />
        <ul className="flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-7" dir="ltr">
          {topBrands.map((b, i) => (
            <li key={b.slug}>
              <Link prefetch={false} href={lp(lang, `/marque/${b.slug}`)} className={`inline-flex min-h-11 items-center font-extrabold leading-none tracking-tight hover:text-brand ${i < 6 ? "text-[1.7rem] sm:text-5xl" : i < 14 ? "text-xl sm:text-3xl" : "text-base text-ink-soft sm:text-xl"}`}>{b.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-12 pt-14 sm:pt-20 lg:grid-cols-[2fr_1fr]">
        <div>
          <SectionHead title={t.guidesHome} href={lp(lang, "/guides")} more={t.seeAll} />
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {GUIDES.slice(0, 8).map(g => (
              <li key={g.slug} className="border-t border-line">
                <Link prefetch={false} href={lp(lang, "/guide/" + g.slug)} className="flex min-h-14 items-center py-2 text-base font-medium underline-offset-4 hover:text-brand hover:underline">{t.guideH1(g[lang].name)}</Link>
              </li>
            ))}
            <li className="border-t border-line">
              <Link prefetch={false} href={lp(lang, "/observatoire")} className="flex min-h-14 items-center py-2 text-base font-medium underline-offset-4 hover:text-brand hover:underline">{ar ? "مرصد الأسعار في تونس" : "Observatoire des prix en Tunisie"}</Link>
            </li>
          </ul>
        </div>
        <div>
          <SectionHead title={t.shopsBlock} href={lp(lang, "/paras")} more={t.seeAll} />
          <details className="rounded-lg border-2 border-ink px-4">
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
          <p className="mt-4 bg-mist p-4 text-sm">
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
