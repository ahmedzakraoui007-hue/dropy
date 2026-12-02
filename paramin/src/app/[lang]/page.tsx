import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { fmtDate, getT, type Dict } from "@/lib/i18n";
import { alternates, lp, type Lang } from "@/lib/site";
import { activeShops, brands, categoryCounts, CATEGORY_IDS, fmt, getShop, popularIn, stats, topDeals, type Product } from "@/lib/catalog";
import { homeSeo } from "@/content/seo";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import Faq from "@/components/Faq";

export const revalidate = 3600;

const FREQUENT = ["Effaclar Duo", "Cicaplast Baume B5", "Anthelios", "Sensibio H2O", "Cleanance", "Minéral 89", "CeraVe", "Mustela"];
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
  const deals = topDeals(16);
  const grid = deals.slice(0, 6);
  const table = deals.slice(6, 14);
  const used = new Set(deals.map((p) => p.id));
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
      <section className="pb-6 pt-6 md:pt-8">
        <h1 className="text-2xl font-semibold md:text-[28px]">{t.heroTitle}</h1>
        <p className="mt-1 text-ink-soft">{t.homeIntro(s.products.toLocaleString("fr-FR"), s.shops, fmtDate(s.generatedAt, lang))}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-ink-soft">{t.frequent}</span>
          {FREQUENT.map((q) => (
            <Link key={q} href={`${lp(lang, "/recherche")}?q=${encodeURIComponent(q)}`} dir="ltr" className="text-brand hover:underline">
              {q}
            </Link>
          ))}
        </p>
      </section>

      {grid.length ? (
        <section className="pt-2">
          <SectionHead title={t.deals} sub={t.dealsSub} href={`${lp(lang, "/recherche")}?sort=economie&compare=1`} more={t.seeAll} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {grid.map((p, i) => (
              <ProductCard key={p.id} p={p} t={t} lang={lang} priority={i < 6} />
            ))}
          </div>
        </section>
      ) : null}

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
