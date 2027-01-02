import { framed } from "@/lib/photo-frame";
import Link from "next/link";
import { brandInsight, fmt, getShop, usualSaving } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import { BRAND_INFO } from "@/content/brands";
import ProductImage from "./ProductImage";
import ShopAvatar from "./ShopAvatar";
import Faq from "./Faq";

export function brandFaq(slug: string, name: string, t: Dict) {
  const d = brandInsight(slug);
  const items: { q: string; a: string }[] = [];
  if (d.winners[0] && d.compared >= 3) items.push({ q: t.brandFaqWhereQ(name), a: t.brandFaqWhereA(name, d.winners[0].name, d.winners[0].pct, d.compared) });
  for (const p of d.top.slice(0, 2)) {
    const st = p.offers.filter((o) => o.inStock);
    if (st.length < 2) continue;
    items.push({ q: t.brandFaqPriceQ(p.title), a: t.brandFaqPriceA(p.title, fmt(st[0].price), getShop(st[0].shop)?.name ?? st[0].shop, st.length, fmt(st[st.length - 1].price)) });
  }
  if (d.carriers) items.push({ q: t.brandFaqCountQ(name), a: t.brandFaqCountA(name, d.carriers, d.total) });
  items.push({ q: t.brandFaqShipQ, a: t.brandFaqShipA });
  return items;
}

export default function BrandInsights({ slug, name, lang, t }: { slug: string; name: string; lang: Lang; t: Dict }) {
  const d = brandInsight(slug);
  const info = BRAND_INFO[slug]?.[lang];
  return (
    <>
      <div className="mx-auto max-w-7xl px-4">
        {d.top.length >= 3 ? (
          <section className="pt-12" aria-labelledby="brand-top">
            <h2 id="brand-top" className="text-xl font-bold tracking-tight md:text-2xl">{t.brandTopTitle(name)}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t.brandTopSub}</p>
            <ol className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {d.top.map((p, i) => {
                const st = p.offers.filter((o) => o.inStock);
                const u = usualSaving(p);
                return (
                  <li key={p.id}>
                    <Link href={lp(lang, `/produit/${p.slug}`)} className="flex items-center gap-3 px-3 py-3 hover:bg-mist md:px-4">
                      <span className="w-6 shrink-0 text-center text-sm font-bold text-ink-soft num">{i + 1}</span>
                      <span className="h-12 w-12 shrink-0">
                        <ProductImage images={framed(p)} alt="" className="h-full w-full object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-sm font-medium md:text-[15px]" dir="auto">{p.title}</span>
                        <span className="mt-0.5 block text-xs text-ink-soft">
                          {t.colParas} : <span className="num">{st.length}</span>
                          {u.dt >= 1 && u.pct <= 0.6 ? <span className="text-deal"> · {t.saveUpTo(fmt(u.dt))}</span> : null}
                        </span>
                      </span>
                      <span className="shrink-0 text-end">
                        <span className="block font-bold text-brand num">{fmt(st[0]?.price)} DT</span>
                        <span className="block text-xs text-ink-soft">{getShop(st[0]?.shop ?? "")?.name}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {d.winners.length >= 2 && d.compared >= 5 ? (
          <section className="pt-12" aria-labelledby="brand-where">
            <h2 id="brand-where" className="text-xl font-bold tracking-tight md:text-2xl">{t.brandWhereTitle(name)}</h2>
            <p className="mt-1 max-w-3xl text-sm text-ink-soft">{t.brandWhereSub(d.compared)}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {d.winners.map((w) => (
                <li key={w.shop} className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3">
                  <ShopAvatar id={w.shop} name={w.name} size={38} />
                  <span className="min-w-0">
                    <Link href={lp(lang, "/paras/" + w.shop) + "?brand=" + slug} className="block truncate font-semibold hover:text-brand">
                      {w.name}
                    </Link>
                    <span className="block text-xs text-ink-soft num">{t.brandWinLine(w.count, w.pct)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {info ? (
          <section className="pt-12" aria-labelledby="brand-about">
            <h2 id="brand-about" className="text-xl font-bold tracking-tight md:text-2xl">{t.brandAboutTitle(name)}</h2>
            <p className="mt-2 max-w-4xl leading-relaxed text-ink-soft">{info}</p>
          </section>
        ) : null}
      </div>
      <Faq title={t.faqTitle} items={brandFaq(slug, name, t)} />
    </>
  );
}
