import { assess } from "@/lib/quality";
import { getShopSettings } from "@/lib/shop-settings";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, BookOpen, ChevronRight, Flame, Store, TrendingDown, type LucideIcon } from "lucide-react";
import Carousel from "@/components/Carousel";
import Reveal from "@/components/Reveal";
import ShopAvatar from "@/components/ShopAvatar";
import { fmtDate, getT, type Dict } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExample, popularIn, promos, stats, type Product } from "@/lib/catalog";
import { DEMAND, POPULAR_QUERIES } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import { ScanBarcode, ShoppingBasket } from "lucide-react";
import SearchBox from "@/components/SearchBox";
import CategoryIcon from "@/components/CategoryIcon";
import { searchLabels } from "@/components/labels";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import Faq from "@/components/Faq";

export const revalidate = 3600;

const ROWS = ["solaire", "visage"];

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

function CompareTable({ items, t, lang }: { items: Product[]; t: Dict; lang: Lang }) {
  const cur = lang === "ar" ? "د.ت" : "DT";
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full text-sm">
        <thead className="hidden bg-mist text-start text-xs text-ink-soft md:table-header-group">
          <tr>
            <th className="px-4 py-2.5 text-start font-medium">{t.colProduct}</th>
            <th className="px-4 py-2.5 text-start font-medium">{t.colLowest}</th>
            <th className="px-4 py-2.5 text-end font-medium">{t.colHighest}</th>
            <th className="px-4 py-2.5 text-end font-medium">{t.colGap}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((p) => {
            const best = p.offers.find((o) => o.inStock);
            return (
              <tr key={p.id} className="hover:bg-mist/60">
                <td className="px-4 py-3">
                  <Link href={lp(lang, `/produit/${p.slug}`)} className="flex items-center gap-3">
                    <span className="h-12 w-12 shrink-0">
                      <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs uppercase text-ink-soft">{p.brand}</span>
                      <span className="line-clamp-2 hover:text-brand" dir="auto">{p.title}</span>
                      <span className="mt-1 block text-xs text-ink-soft md:hidden">
                        <b className="font-semibold text-brand num">{fmt(p.minPrice)} {cur}</b> {t.at} {best ? getShop(best.shop)?.name : ""} · <span className="text-deal num">−{fmt((p.maxPrice ?? 0) - (p.minPrice ?? 0))} {cur}</span>
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <span className="block font-semibold text-brand num">{fmt(p.minPrice)} {cur}</span>
                  <span className="text-xs text-ink-soft">{best ? getShop(best.shop)?.name : ""}</span>
                </td>
                <td className="hidden px-4 py-3 text-end text-ink-soft md:table-cell num">{fmt(p.maxPrice)} {cur}</td>
                <td className="hidden px-4 py-3 text-end font-semibold text-deal md:table-cell num">−{fmt((p.maxPrice ?? 0) - (p.minPrice ?? 0))} {cur}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const s = stats();
  const [sponsorships,settings]=await Promise.all([getSponsorships(),getShopSettings()]);
  const sponsor = pickSponsor(sponsorships, "home");
  const demand = demandProducts(DEMAND, 8);
  const used = new Set(demand.map((p) => p.id));
  const deals = everydayDeals(30).filter((p) => !used.has(p.id));
  const grid = deals.slice(0, 10);
  const table = deals.slice(10, 18);
  deals.forEach((p) => used.add(p.id));
  const promoList = promos(80).filter((x) => !used.has(x.p.id)).slice(0, 10);
  const ex = heroExample();
  const check=ex?assess(ex,settings):null;
  const exStock = check && !check.conflict && !check.unusual ? check.offers : [];
  const rows = ROWS.map((c) => {
    const items = popularIn(c, 6, used);
    items.forEach((p) => used.add(p.id));
    return { c, items };
  }).filter((r) => r.items.length >= 4);
  const cats = categoryCounts();
  const topBrands = brands().slice(0, 18);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <div className="mx-auto max-w-7xl px-4">
      <section className="relative mt-3 grid items-center gap-6 rounded-[1.75rem] border border-[#cde7d9] bg-[radial-gradient(ellipse_at_top_right,#c2efd9,transparent_57%),linear-gradient(135deg,#f6fcf9,#e6f5ef)] px-4 py-6 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14 lg:px-12 lg:py-10 [&>*]:min-w-0">
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-deep"><span className="size-2 rounded-full bg-brand" aria-hidden/>{s.shops} {lang==="ar"?"بارافارماسي في تونس":"parapharmacies en Tunisie"}</div>
          <h1 className="max-w-xl text-balance text-[1.85rem] font-bold leading-[1.12] tracking-tight text-[#103d30] md:text-5xl">{t.heroTitle}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft md:text-base">{lang==="ar"?"اكتب اسم المنتج وميزانيّتك، مثلاً «واقي شمس أقل من 40 دينار».":"Essayez « écran solaire moins de 50 DT » ou scannez un produit."}</p>
          <div className="mt-5 max-w-xl">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
            <div className="mt-3 hidden sm:grid grid-cols-2 gap-2 text-sm font-semibold">
              <Link className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-paper px-2 py-2 text-center text-brand-deep hover:bg-brand-tint" href={lp(lang, "/scanner")}><ScanBarcode aria-hidden className="size-5 shrink-0" />{t.shortScan}</Link>
              <Link className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-paper px-2 py-2 text-center text-brand-deep hover:bg-brand-tint" href={lp(lang, "/favoris")}><ShoppingBasket aria-hidden className="size-5 shrink-0" />{t.shortBasket}</Link>
            </div>
          </div>
          <nav className="mt-3 flex max-w-xl flex-wrap gap-1.5 pb-1 text-xs font-semibold sm:text-sm">
            {[
              ["/petits-prix", lang === "ar" ? "حتى 50 د.ت" : "Jusqu’à 50 DT"],
              ["/marques", lang === "ar" ? "الماركات" : "Marques"],
              ["/paras", lang === "ar" ? "المتاجر" : "Paras"]
            ].map(([href,label]) => <Link prefetch={false} className="shrink-0 rounded-full bg-white px-2.5 py-3 sm:px-4 text-brand-deep shadow-sm ring-1 ring-inset ring-brand/20 hover:bg-brand-tint" key={href} href={lp(lang, href)}>{label}</Link>)}
          </nav>
          <p className="mt-3 hidden sm:flex flex-wrap items-center gap-2 text-sm justify-start">
            <span className="hidden text-ink-soft sm:inline">{t.frequent}</span>
            {POPULAR_QUERIES.slice(0, 3).map((q) => (
              <Link key={q} href={`${lp(lang, "/recherche")}?q=${encodeURIComponent(q)}`} dir="ltr" className="rounded-full border border-line bg-paper px-3 py-2 hover:border-brand hover:text-brand">
                {q}
              </Link>
            ))}
          </p>

        </div>
        {ex && exStock.length >= 2 ? (
          <Link href={lp(lang, `/produit/${ex.slug}`)} className="group relative hidden sm:block rounded-2xl border border-line bg-paper p-4 sm:p-6 shadow-[0_18px_40px_-20px_rgba(6,122,52,0.45)] transition hover:shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">{t.exampleTitle}</p>
            <div className="mt-3 flex items-center gap-4">
              <span className="h-16 w-16 shrink-0 sm:h-24 sm:w-24">
                <ProductImage images={ex.images} alt={ex.title} lazy={false} priority className="h-full w-full object-contain" />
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
      <RecentlyViewed lang={lang}/>
      <nav className="pt-4 sm:pt-8" aria-label={t.categories}>
        <ul className="scrollbar-none -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {CATEGORY_IDS.filter((c) => c !== "autres" && cats[c]).map((c, i) => (
            <li key={c} className="w-[29%] shrink-0 snap-start sm:w-auto">
              <Link href={lp(lang, `/categorie/${c}`)} style={{ "--cat": CAT_COLORS[i % CAT_COLORS.length] } as React.CSSProperties} className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-paper px-2 py-3 text-center transition duration-300 hover:-translate-y-1 hover:border-[var(--cat)] hover:shadow-lg">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[color-mix(in_srgb,var(--cat)_12%,white)] text-[var(--cat)] transition duration-300 group-hover:scale-110 group-hover:bg-[var(--cat)] group-hover:text-white">
                  <CategoryIcon id={c} className="h-6 w-6" />
                </span>
                <span className="text-sm font-medium leading-tight">{t.catNames[c]}</span>
                <span className="text-xs text-ink-soft num">{(cats[c] || 0).toLocaleString("fr-FR")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Reveal className="pt-8">
        <section aria-label={t.shopsBlock} className="relative overflow-hidden rounded-2xl bg-ink py-3 text-white">
          <div className="flex items-center gap-3">
            <span className="relative z-10 flex shrink-0 items-center gap-2 bg-ink ps-4 pe-3 text-sm font-semibold">
              <Store className="h-4 w-4 text-[#5ee08f]" aria-hidden />
              <span className="num sm:hidden" aria-label={t.trustShops(s.shops)}>{s.shops}</span>
              <span className="hidden sm:inline">{t.trustShops(s.shops)}</span>
            </span>
            <div className="min-w-0 flex-1 overflow-hidden">
              <ul className="marquee flex w-max gap-2">
                {[...shops, ...shops].map((sh, i) => (
                  <li key={`${sh.id}-${i}`} aria-hidden={i >= shops.length || undefined}>
                    <Link href={`${lp(lang, "/recherche")}?shop=${sh.id}`} tabIndex={i >= shops.length ? -1 : undefined} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/10 py-1 ps-1 pe-3 text-sm hover:bg-white/20">
                      <ShopAvatar id={sh.id} name={sh.name} size={24} />
                      {sh.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Reveal>

      {demand.length ? (
        <Band tone="brand">
          <SectionHead title={t.demandTitle} sub={t.demandSub} icon={Flame} tone="brand" />
          <Carousel label={t.demandTitle} prev={t.prev} next={t.next}>
            {demand.map((p, i) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} priority={i < 2} />
            ))}
          </Carousel>
        </Band>
      ) : null}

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

      {table.length ? (
        <Band tone="plain">
          <SectionHead title={t.todayTable} sub={t.todayTableSub} />
          <CompareTable items={table} t={t} lang={lang} />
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

      {rows.map(({ c, items }, i) => (
        <Reveal key={c} className="pt-10">
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-sm" style={{ background: CAT_COLORS[(i * 3 + 1) % CAT_COLORS.length] }}>
                  <CategoryIcon id={c} className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-bold tracking-tight md:text-2xl">{t.inCategory(t.catNames[c])}</h2>
              </div>
              <Link href={lp(lang, `/categorie/${c}`)} className="inline-flex shrink-0 items-center text-sm font-medium text-brand hover:underline">
                {t.seeAll} <span className="ms-1 hidden text-ink-soft sm:inline num">({(cats[c] || 0).toLocaleString("fr-FR")})</span> <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
            <Carousel label={t.inCategory(t.catNames[c])} prev={t.prev} next={t.next}>
              {items.map((p) => (
                <ProductCard key={p.id} p={p} t={t} lang={lang} />
              ))}
            </Carousel>
          </section>
        </Reveal>
      ))}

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
                <Link href={`${lp(lang, "/recherche")}?shop=${sh.id}`} className="hover:text-brand hover:underline">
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
