import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import Carousel from "@/components/Carousel";
import PriceScale from "@/components/PriceScale";
import ProductImage from "@/components/ProductImage";

import { getT } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExample, promos, search, stats } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import SearchBox from "@/components/SearchBox";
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
  const ex = heroExample();
  const check=ex?assess(ex,settings):null;
  const exStock = check && !check.conflict && !check.unusual ? check.offers : [];
  const cats = categoryCounts();
  const aisles = ["visage", "solaire", "cheveux", "bebe-maman", "complements", "corps"].filter((c) => cats[c]).map((id) => ({
    id,
    item: search({ category: id, perPage: 12, onlyCompared: true }).items.find((p) => p.images.length > 1 && p.inStockCount > 1),
  }));
  const topBrands = brands().slice(0, 24);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <section className="bg-brand text-white lg:bg-[linear-gradient(to_right,var(--color-brand)_calc(50%+44px),var(--color-paper)_0)] lg:rtl:bg-[linear-gradient(to_left,var(--color-brand)_calc(50%+44px),var(--color-paper)_0)] lg:border-b lg:border-line">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="min-w-0 px-4 pb-8 pt-8 sm:px-6 sm:py-14 lg:py-20 lg:pe-14">
          <h1 className="pm-display max-w-[15ch] text-[clamp(2.3rem,5.4vw,4.25rem)] leading-[1.02]">
            {ar ? "قارن أسعار البارافارماسي في تونس" : "Comparez les prix des parapharmacies"}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            {ar ? `نفس المنتج، ${s.shops} بارافارماسي. شوف شكون يبيع أرخص قبل ما تشري.` : `Le même produit, ${s.shops} parapharmacies tunisiennes. Voyez qui le vend le moins cher avant d’acheter.`}
          </p>
          <div className="relative z-10 mt-6 max-w-xl text-ink">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 text-[15px] font-medium">
            {([["/petits-prix", ar ? "حتى 50 د.ت" : "Moins de 50 DT"], ["/baisses-de-prix", t.dropsNav], ["/scanner", t.shortScan]] as const).map(([href, name]) => (
              <Link key={href} prefetch={false} href={lp(lang, href)} className="inline-flex min-h-11 items-center underline decoration-white/50 underline-offset-4 hover:decoration-white">{name}</Link>
            ))}
          </div>
        </div>
        {ex && exStock.length >= 2 && (
          <Link prefetch={false} href={lp(lang, "/produit/" + ex.slug)} className="group flex min-w-0 flex-col justify-center gap-5 bg-paper px-4 py-7 text-ink sm:px-8 lg:py-12 lg:pe-6 lg:ps-10">
            <span className="flex items-center gap-4 sm:gap-6">
              <span className="size-28 shrink-0 sm:size-56">
                <ProductImage images={ex.images} alt={ex.title} lazy={false} priority className="size-full object-contain" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-ink-soft">{t.exampleTitle}</span>
                <span dir="auto" className="mt-1 line-clamp-3 text-lg font-bold leading-snug group-hover:text-brand sm:text-xl">{ex.title}</span>
              </span>
            </span>
            <PriceScale offers={exStock} shop={getShop(exStock[0].shop)?.name ?? exStock[0].shop} lang={lang} label={t.exampleSave(fmt(exStock[exStock.length - 1].price - exStock[0].price))} />
            <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <strong className="text-base">{t.exampleSave(fmt(exStock[exStock.length - 1].price - exStock[0].price))}</strong>
              <span className="font-semibold text-brand underline underline-offset-4">{t.offerCount(exStock.length)}</span>
            </span>
          </Link>
        )}
      </div>
    </section>
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <BasketReturn lang={lang} />
      <nav aria-label={t.categories} className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pt-8 sm:mx-0 sm:grid sm:grid-cols-6 sm:gap-5 sm:px-0 sm:pt-12">
        {aisles.map(({ id, item }) => (
          <Link key={id} prefetch={false} href={lp(lang, "/categorie/" + id)} className="group w-28 shrink-0 snap-start sm:w-auto">
            <span className="block aspect-square bg-mist p-4 transition-colors group-hover:bg-brand-tint">
              {item && <ProductImage images={item.images} alt="" className="size-full object-contain mix-blend-multiply" />}
            </span>
            <span className="mt-2 block text-[15px] font-semibold leading-tight group-hover:text-brand">{t.catNames[id]}</span>
            <span className="num text-[13px] text-ink-soft">{cats[id].toLocaleString("fr-FR")}</span>
          </Link>
        ))}
      </nav>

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
