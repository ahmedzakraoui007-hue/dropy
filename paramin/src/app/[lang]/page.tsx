import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fmtDate, getT, type Dict } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, demandProducts, everydayDeals, fmt, getShop, heroExample, popularIn, promos, stats, type Product } from "@/lib/catalog";
import { DEMAND, POPULAR_QUERIES } from "@/content/demand";
import { GUIDES } from "@/content/guides";
import SearchBox from "@/components/SearchBox";
import CategoryIcon from "@/components/CategoryIcon";
import { searchLabels } from "@/components/labels";
import { Check } from "lucide-react";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import Faq from "@/components/Faq";

export const revalidate = 3600;

const ROWS = ["solaire", "visage", "bebe-maman", "cheveux", "complements"];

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

function SectionHead({ title, sub, href, more }: { title: string; sub?: string; href?: string; more?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b border-line pb-2">
      <div>
        <h2 className="text-lg font-semibold md:text-xl">{title}</h2>
        {sub ? <p className="mt-0.5 text-sm text-ink-soft">{sub}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="inline-flex shrink-0 items-center text-sm text-brand hover:underline">
          {more} <ChevronRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      ) : null}
    </div>
  );
}

function CompareTable({ items, t, lang }: { items: Product[]; t: Dict; lang: Lang }) {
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
                        <b className="font-semibold text-brand num">{fmt(p.minPrice)} DT</b> {t.at} {best ? getShop(best.shop)?.name : ""} · <span className="text-deal num">−{fmt((p.maxPrice ?? 0) - (p.minPrice ?? 0))} DT</span>
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <span className="block font-semibold text-brand num">{fmt(p.minPrice)} DT</span>
                  <span className="text-xs text-ink-soft">{best ? getShop(best.shop)?.name : ""}</span>
                </td>
                <td className="hidden px-4 py-3 text-end text-ink-soft md:table-cell num">{fmt(p.maxPrice)} DT</td>
                <td className="hidden px-4 py-3 text-end font-semibold text-deal md:table-cell num">−{fmt((p.maxPrice ?? 0) - (p.minPrice ?? 0))} DT</td>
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
  const s = stats();
  const sponsor = pickSponsor(await getSponsorships(), "home");
  const demand = demandProducts(DEMAND, 12);
  const used = new Set(demand.map((p) => p.id));
  const deals = everydayDeals(20).filter((p) => !used.has(p.id));
  const grid = deals.slice(0, 6);
  const table = deals.slice(6, 14);
  deals.forEach((p) => used.add(p.id));
  const promoList = promos(60).filter((x) => !used.has(x.p.id)).slice(0, 6);
  const ex = heroExample();
  const exStock = ex ? ex.offers.filter((o) => o.inStock) : [];
  const rows = ROWS.map((c) => {
    const items = popularIn(c, 6, used);
    items.forEach((p) => used.add(p.id));
    return { c, items };
  }).filter((r) => r.items.length >= 4);
  const cats = categoryCounts();
  const topBrands = brands().slice(0, 40);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers);
  const seo = homeSeo[lang];
  const v = { count: s.products.toLocaleString("fr-FR"), shops: s.shops, year: new Date().getFullYear() };

  return (
    <>
    <div className="mx-auto max-w-7xl px-4">
      <section className="mt-4 grid gap-6 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand-tint via-paper to-paper p-5 md:mt-6 md:p-8 lg:grid-cols-[1.3fr_1fr] lg:items-center [&>*]:min-w-0">
        <div>
          <h1 className="text-[26px] font-semibold leading-tight tracking-tight md:text-4xl">{t.heroTitle}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft md:text-base">{t.heroLead(s.gap || 20, s.shops)}</p>
          <div className="mt-5 max-w-xl">
            <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-soft">{t.frequent}</span>
            {POPULAR_QUERIES.slice(0, 8).map((q) => (
              <Link key={q} href={`${lp(lang, "/recherche")}?q=${encodeURIComponent(q)}`} dir="ltr" className="rounded-full border border-line bg-paper px-2.5 py-0.5 hover:border-brand hover:text-brand">
                {q}
              </Link>
            ))}
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
            {[t.trustProducts(s.products.toLocaleString("fr-FR")), t.trustShops(s.shops), t.trustDaily, t.trustFree].map((x) => (
              <li key={x} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-brand" />
                {x}
              </li>
            ))}
          </ul>
        </div>
        {ex && exStock.length >= 2 ? (
          <Link href={lp(lang, `/produit/${ex.slug}`)} className="group block rounded-xl border border-line bg-paper p-4 shadow-sm transition hover:shadow-md">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">{t.exampleTitle}</p>
            <div className="mt-3 flex items-center gap-4">
              <span className="h-20 w-20 shrink-0">
                <ProductImage images={ex.images} alt={ex.title} lazy={false} className="h-full w-full object-contain" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase text-ink-soft">{ex.brand}</span>
                <span className="line-clamp-2 font-medium group-hover:text-brand" dir="auto">{ex.title}</span>
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line text-sm">
              {[exStock[0], exStock[Math.floor(exStock.length / 2)], exStock[exStock.length - 1]].filter((o, i, a) => a.indexOf(o) === i).map((o, i) => (
                <li key={o.shop} className="flex items-center justify-between py-1.5">
                  <span className={i === 0 ? "font-medium" : "text-ink-soft"}>{getShop(o.shop)?.name}</span>
                  <span className={`num ${i === 0 ? "font-semibold text-brand" : "text-ink-soft"}`}>{fmt(o.price)} DT</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 rounded-md bg-deal-tint px-3 py-1.5 text-sm font-semibold text-deal num">{t.exampleSave(fmt(exStock[exStock.length - 1].price - exStock[0].price))}</p>
          </Link>
        ) : null}
      </section>

      <nav className="pt-8" aria-label={t.categories}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {CATEGORY_IDS.filter((c) => c !== "autres" && cats[c]).map((c) => (
            <li key={c}>
              <Link href={lp(lang, `/categorie/${c}`)} className="group flex h-full flex-col items-center gap-2 rounded-xl border border-line bg-paper px-2 py-3 text-center transition hover:border-brand hover:shadow-sm">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-tint text-brand transition group-hover:bg-brand group-hover:text-white">
                  <CategoryIcon id={c} className="h-5 w-5" />
                </span>
                <span className="text-sm font-medium leading-tight">{t.catNames[c]}</span>
                <span className="text-xs text-ink-soft num">{(cats[c] || 0).toLocaleString("fr-FR")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {demand.length ? (
        <section className="pt-10">
          <SectionHead title={t.demandTitle} sub={t.demandSub} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {demand.map((p, i) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} priority={i < 6} />
            ))}
          </div>
        </section>
      ) : null}

      {sponsor ? (
        <div className="pt-10">
          <SponsoredBlock s={sponsor} products={sponsorProducts(sponsor)} placement="home" lang={lang} />
        </div>
      ) : null}

      {grid.length ? (
        <section className="pt-10">
          <SectionHead title={t.everydayTitle} sub={t.everydaySub} href={`${lp(lang, "/recherche")}?sort=economie&compare=1`} more={t.seeAll} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {grid.map((p, i) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} />
            ))}
          </div>
        </section>
      ) : null}

      {promoList.length ? (
        <section className="pt-10">
          <SectionHead title={t.promosHome} sub={t.promosHomeSub} href={lp(lang, "/baisses-de-prix")} more={t.seeAll} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {promoList.map((x) => (
              <ProductCard key={x.p.id} p={x.p} t={t} lang={lang} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="pt-10">
        <SectionHead title={t.guidesHome} sub={t.guidesHomeSub} href={lp(lang, "/guides")} more={t.seeAll} />
        <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {GUIDES.slice(0, 12).map((g) => (
            <li key={g.slug}>
              <Link href={lp(lang, `/guide/${g.slug}`)} className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2.5 hover:border-brand hover:text-brand">
                {t.guideH1(g[lang].name)}
                <ChevronRight className="h-4 w-4 shrink-0 text-ink-soft rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {table.length ? (
        <section className="pt-10">
          <SectionHead title={t.todayTable} sub={t.todayTableSub} />
          <CompareTable items={table} t={t} lang={lang} />
        </section>
      ) : null}

      {rows.map(({ c, items }) => (
        <section key={c} className="pt-10">
          <SectionHead title={t.inCategory(t.catNames[c])} href={lp(lang, `/categorie/${c}`)} more={`${t.seeAll} (${(cats[c] || 0).toLocaleString("fr-FR")})`} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {items.map((p) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} />
            ))}
          </div>
        </section>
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

      <section className="mt-12 rounded-2xl bg-mist p-6">
        <h2 className="text-lg font-semibold md:text-xl">{t.howTitle}</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {([[t.how1, t.how1d], [t.how2, t.how2d], [t.how3, t.how3d]] as [string, string][]).map(([h, d], i) => (
            <li key={h} className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-white">{i + 1}</span>
              <span>
                <span className="block font-medium">{h}</span>
                <span className="text-sm text-ink-soft">{d}</span>
              </span>
            </li>
          ))}
        </ol>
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
