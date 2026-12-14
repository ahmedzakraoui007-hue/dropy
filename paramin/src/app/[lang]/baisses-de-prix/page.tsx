import type { Metadata } from "next";
import Link from "next/link";
import { activeShops, CATEGORY_IDS, fmt, getCatalog, getShop, promos } from "@/lib/catalog";
import { weeklyDrops } from "@/lib/history";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ cat?: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const { cat } = await searchParams;
  const { t } = getT(lang);
  const n = promos(1e9).length;
  return {
    title: { absolute: t.dropsMetaTitle(n) },
    description: t.dropsMeta(n, activeShops().length),
    alternates: alternates(lang, "/baisses-de-prix"),
    robots: cat ? { index: false, follow: true } : undefined,
    openGraph: { title: t.dropsMetaTitle(n), url: lp(lang, "/baisses-de-prix") },
  };
}

function Card({ href, images, brand, title, price, was, pct, shop, lang }: { href: string; images: string[]; brand: string | null; title: string; price: number; was: number; pct: number; shop: string; lang: Lang }) {
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  return (
    <Link href={href} className="group flex flex-col rounded-lg border border-line bg-paper p-3 transition hover:border-ink-soft/50 hover:shadow-md">
      <div className="relative aspect-square">
        <ProductImage images={images} alt={title} className="h-full w-full object-contain" />
        <span className="absolute start-0 top-0 rounded bg-deal px-1.5 py-0.5 text-xs font-semibold text-paper num">−{Math.round(pct)}%</span>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {brand ? <span className="text-xs uppercase text-ink-soft">{brand}</span> : null}
        <h3 className="mt-0.5 line-clamp-2 text-sm leading-snug group-hover:text-brand" dir="auto">
          {title}
        </h3>
        <div className="mt-auto pt-2.5">
          <span className="text-lg font-semibold leading-tight text-brand num">{fmt(price)} {cur}</span>{" "}
          <s className="text-xs text-ink-soft num">{fmt(was)} {cur}</s>
          <span className="mt-0.5 block text-xs text-ink-soft">{t.atShop(shop)}</span>
        </div>
      </div>
    </Link>
  );
}

export default async function Drops({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ cat?: string }> }) {
  const { lang } = await params;
  const { cat: rawCat } = await searchParams;
  const { t } = getT(lang);
  const cat = rawCat && (CATEGORY_IDS as readonly string[]).includes(rawCat) ? rawCat : undefined;
  const drops = weeklyDrops(7, 120).filter((d) => !cat || d.p.category === cat).slice(0, 24);
  const list = promos(48, cat);
  const shops = activeShops().length;
  const base = lp(lang, "/baisses-de-prix");
  const cats = CATEGORY_IDS.filter((c) => c !== "autres");
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-semibold md:text-[28px]">{t.dropsTitle}</h1>
      <p className="mt-1 max-w-3xl text-ink-soft">{t.dropsIntro(shops, fmtDate(getCatalog().generatedAt, lang))}</p>
      <nav className="scrollbar-none mt-4 flex gap-2 overflow-x-auto text-sm">
        <Link href={base} className={`shrink-0 rounded-full border px-3 py-1 ${!cat ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
          {t.allCats}
        </Link>
        {cats.map((c) => (
          <Link key={c} href={`${base}?cat=${c}`} className={`shrink-0 rounded-full border px-3 py-1 ${cat === c ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>
            {t.catNames[c]}
          </Link>
        ))}
      </nav>

      <Link href={lp(lang, "/petits-prix")} className="mt-4 inline-flex rounded-xl bg-brand-tint px-4 py-3 text-sm font-semibold text-brand-deep">
        {lang === "ar" ? "اختيارات حتى 50 د.ت" : "La sélection à 50 DT maximum"}
      </Link>
      <section className="pt-8">
        <h2 className="text-lg font-semibold md:text-xl">{t.dropsWeek}</h2>
        <p className="mb-4 text-sm text-ink-soft">{t.dropsWeekSub}</p>
        {drops.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {drops.map((d) => (
              <Card key={d.p.id} href={lp(lang, `/produit/${d.p.slug}`)} images={d.p.images} brand={d.p.brand} title={d.p.title} price={d.now} was={d.before} pct={d.pct} shop={getShop(d.p.offers.find((o) => o.inStock)?.shop || "")?.name || ""} lang={lang} />
            ))}
          </div>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{t.dropsWeekEmpty}</p>
        )}
      </section>

      <section className="pt-10">
        <h2 className="text-lg font-semibold md:text-xl">{t.promosTitle}</h2>
        <p className="mb-4 text-sm text-ink-soft">{t.promosSub}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((x) => (
            <Card key={x.p.id} href={lp(lang, `/produit/${x.p.slug}`)} images={x.p.images} brand={x.p.brand} title={x.p.title} price={x.offer.price} was={x.offer.regular!} pct={x.pct} shop={getShop(x.offer.shop)?.name || x.offer.shop} lang={lang} />
          ))}
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: t.dropsTitle, url: abs(lang, "/baisses-de-prix"), itemListElement: list.slice(0, 20).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: abs(lang, `/produit/${x.p.slug}`), name: x.p.title })) }} />
    </div>
  );
}
