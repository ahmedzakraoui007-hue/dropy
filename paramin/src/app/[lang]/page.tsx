import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, BookOpen, ChevronRight, TrendingDown, type LucideIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Reveal from "@/components/Reveal";

import { fmtDate, getT, type Dict } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExample, promos, stats } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import SearchBox from "@/components/SearchBox";
import CategoryIcon from "@/components/CategoryIcon";
import { searchLabels } from "@/components/labels";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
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

const TONES = {
  brand: { panel: "bg-gradient-to-br from-brand-tint via-[#dff3e7] to-[#cdebd9]", icon: "bg-brand text-white", link: "text-brand-deep" },
  deal: { panel: "bg-gradient-to-br from-deal-tint via-[#ffe8d9] to-[#ffd9c2]", icon: "bg-deal text-white", link: "text-[#9a3208]" },
  sky: { panel: "bg-gradient-to-br from-[#eaf2fc] via-[#e0ecfa] to-[#d1e3f7]", icon: "bg-[#0b5cad] text-white", link: "text-[#0b4f94]" },
  violet: { panel: "bg-gradient-to-br from-[#f3eefb] via-[#ebe2f8] to-[#e0d3f3]", icon: "bg-[#6d3aa8] text-white", link: "text-[#5b2f8f]" },
  plain: { panel: "", icon: "bg-brand-tint text-brand", link: "text-brand" },
};
type Tone = keyof typeof TONES;

const CAT_COLORS = ["#067a34", "#0b5cad", "#c4410b", "#6d3aa8", "#0f766e", "#b4235a", "#4338ca", "#a14c06", "#0e7490", "#9d174d", "#15803d", "#7c2d12"];

function SectionHead({ title, sub, href, more, icon: Icon, tone = "plain" }: { title: string; sub?: string; href?: string; more?: string; icon?: LucideIcon; tone?: Tone }) {
  const c = TONES[tone];
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 items-center gap-3">
        {Icon ? (
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-sm ${c.icon}`}>
            <Icon className="h-5 w-5" aria-hidden />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
          {sub ? <p className="mt-0.5 text-sm text-ink-soft">{sub}</p> : null}
        </div>
      </div>
      {href ? (
        <Link href={href} className={`inline-flex shrink-0 items-center rounded-full bg-paper/80 px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-paper ${c.link}`}>
          {more} <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      ) : null}
    </div>
  );
}

function Band({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <Reveal className="pt-10">
      <section className={tone === "plain" ? "" : `rounded-3xl p-4 md:p-6 ${TONES[tone].panel}`}>{children}</section>
    </Reveal>
  );
}

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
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
    <div className="mx-auto max-w-7xl px-4">
      <section className="relative mt-3 grid items-center gap-6 rounded-[1.75rem] border border-[#cde7d9] bg-[radial-gradient(ellipse_at_top_right,#b8edd7,transparent_60%),linear-gradient(125deg,#f7fcfa,#eaf7ef)] px-4 py-4 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14 lg:px-12 lg:py-5 [&>*]:min-w-0">
        <div className="relative z-10">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-deep"><span className="size-2 rounded-full bg-brand" aria-hidden/>{s.shops} {lang==="ar"?"بارافارماسي في تونس":"parapharmacies en Tunisie"}</div>
          <h1 className="max-w-xl text-balance text-[1.65rem] font-bold leading-[1.12] tracking-tight text-[#103d30] md:text-5xl">{lang==="ar"?"قارن الأسعار قبل ما تشري":"Comparez les prix en parapharmacie"}</h1>
          <div className="mt-4 max-w-xl">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
          </div>
          <nav className="mt-2 flex max-w-xl flex-wrap gap-x-2 text-xs font-semibold sm:text-sm">
            {[
              ["/petits-prix", lang === "ar" ? "حتى 50 د.ت" : "Jusqu’à 50 DT"],
              ["/marques", lang === "ar" ? "الماركات" : "Marques"],
              ["/paras", lang === "ar" ? "المتاجر" : "Paras"]
            ].map(([href,label]) => <Link prefetch={false} className="shrink-0 rounded-full px-1.5 py-2 sm:px-3 text-brand-deep underline underline-offset-4 hover:bg-brand-tint" key={href} href={lp(lang, href)}>{label}</Link>)}
            <Link prefetch={false} className="hidden rounded-full bg-white px-3 py-2 font-semibold text-brand-deep sm:block" href={lp(lang,"/scanner")}>{t.shortScan}</Link>
          </nav>
        </div>
        {ex && exStock.length >= 2 ? (
          <Link prefetch={false} href={lp(lang, `/produit/${ex.slug}`)} className="group relative hidden sm:block rounded-2xl border border-line bg-paper p-4 sm:p-4 shadow-[0_18px_40px_-20px_rgba(6,122,52,0.45)] transition hover:shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">{t.exampleTitle}</p>
            <div className="mt-3 flex items-center gap-4">
              <span className="h-16 w-16 shrink-0 sm:h-20 sm:w-20">
                <ProductImage images={ex.images} alt={ex.title} className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase text-ink-soft">{ex.brand}</span>
                <span className="line-clamp-2 font-medium group-hover:text-brand" dir="auto">{ex.title}</span>
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line text-sm">
              {[exStock[0], exStock[Math.floor(exStock.length / 2)], exStock[exStock.length - 1]].filter((o, i, a) => a.indexOf(o) === i).map((o, i) => (
                <li key={o.shop} className="flex items-center justify-between gap-2 py-1.5 first:font-semibold max-sm:[&:nth-child(2):not(:last-child)]:hidden">
                  <span className={i === 0 ? "font-medium" : "text-ink-soft"}>{getShop(o.shop)?.name}</span>
                  <span className={`num ${i === 0 ? "font-semibold text-brand" : "text-ink-soft"}`}>{fmt(o.price)} {cur}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 rounded-xl bg-brand-tint px-3 py-2 text-sm font-semibold text-brand-deep num">{t.exampleSave(fmt(exStock[exStock.length - 1].price - exStock[0].price))}</p>
          </Link>
        ) : null}
      </section>

      <BasketReturn lang={lang}/>
      <nav aria-label={t.categories} className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:hidden">
        {["visage","solaire","cheveux","bebe-maman","complements","corps"].filter(c => cats[c]).map((c,i)=>(
          <Link key={c} prefetch={false} href={lp(lang, "/categorie/"+c)} className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-mist px-2 text-center text-xs font-semibold hover:bg-brand-tint sm:text-sm">
            <span style={{color: CAT_COLORS[i]}}><CategoryIcon id={c} className="size-4"/></span>{t.catNames[c]}
          </Link>
        ))}
      </nav>
      {demand.length>0 && <section className="pt-6" aria-labelledby="picks">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="picks" className="text-xl font-bold tracking-tight sm:text-2xl">{lang==="ar"?"قارن الأسعار":"Prix à comparer"}</h2>
          <Link prefetch={false} href={lp(lang,"/baisses-de-prix")} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-deep">{lang==="ar"?"انخفاضات الأسعار":"Baisses de prix"}<ChevronRight className="size-4 rtl:rotate-180"/></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
          {demand.slice(0,4).map((p,i)=><ProductCard key={p.id} p={p} lang={lang} t={t} priority={i<2}/>)}
        </div>
      </section>}
      <RecentlyViewed lang={lang}/>
      <Link prefetch={false} href={lp(lang,"/observatoire")} className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-[#0c4036] px-5 py-4 text-white hover:bg-[#145446]">
        <span><strong className="block text-base">{lang==="ar"?"مرصد الأسعار في تونس":"Observatoire des prix en Tunisie"}</strong><span className="text-sm text-emerald-100">{lang==="ar"?"مصادر الأسعار وطريقة المقارنة":"Écarts de prix, date des relevés et méthode"}</span></span>
        <ChevronRight className="size-5 shrink-0 rtl:rotate-180"/>
      </Link>
      {sponsor ? (
        <div className="pt-10">
          <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor)} placement="home" lang={lang} />
        </div>
      ) : null}

      {grid.length ? (
        <Band tone="deal">
          <SectionHead title={t.everydayTitle} sub={t.everydaySub} href={`${lp(lang, "/recherche")}?sort=economie&compare=1`} more={t.seeAll} icon={BadgePercent} tone="deal" />
          <Carousel label={t.everydayTitle} prev={t.prev} next={t.next} tone="deal">
            {grid.map((p) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} />
            ))}
          </Carousel>
        </Band>
      ) : null}

      {promoList.length ? (
        <Band tone="sky">
          <SectionHead title={t.promosHome} sub={t.promosHomeSub} href={lp(lang, "/baisses-de-prix")} more={t.seeAll} icon={TrendingDown} tone="sky" />
          <Carousel label={t.promosHome} prev={t.prev} next={t.next} tone="ink">
            {promoList.map((x) => (
              <ProductCard key={x.p.id} p={x.p} t={t} lang={lang} />
            ))}
          </Carousel>
        </Band>
      ) : null}

      <Band tone="violet">
        <SectionHead title={t.guidesHome} sub={t.guidesHomeSub} href={lp(lang, "/guides")} more={t.seeAll} icon={BookOpen} tone="violet" />
        <ul className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {GUIDES.slice(0, 6).map((g, i) => (
            <li key={g.slug}>
              <Link href={lp(lang, `/guide/${g.slug}`)} className="group flex items-center gap-3 rounded-xl bg-paper px-3 py-3 font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold text-white num" style={{ background: CAT_COLORS[i % CAT_COLORS.length] }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 group-hover:text-[#5b2f8f]">{t.guideH1(g[lang].name)}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </Band>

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

      <Reveal className="mt-12">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-deep via-brand to-[#0f766e] p-6 text-white md:p-8">
          <span aria-hidden className="pointer-events-none absolute -end-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-xl font-bold md:text-2xl">{t.howTitle}</h2>
          <ol className="relative mt-5 grid gap-4 md:grid-cols-3">
            {([[t.how1, t.how1d], [t.how2, t.how2d], [t.how3, t.how3d]] as [string, string][]).map(([h, d], i) => (
              <li key={h} className="flex gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-brand-deep">{i + 1}</span>
                <span>
                  <span className="block font-semibold">{h}</span>
                  <span className="text-sm text-white/90">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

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
