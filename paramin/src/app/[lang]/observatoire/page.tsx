import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_IDS, fmt, getCatalog, getShop, listStats, savings, stats } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, lp, SITE_NAME, SITE_URL, type Lang } from "@/lib/site";
import { observatory } from "@/content/geo";
import Breadcrumbs from "@/components/Breadcrumbs";
import { marketLeaders } from "@/lib/market";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;

const month = (lang: Lang) => new Date().toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-FR", { month: "long", year: "numeric", timeZone: "Africa/Tunis" });

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const s = stats();
  const o = observatory[lang];
  const v = { products: s.products.toLocaleString("fr-FR"), shops: s.shops, gap: s.gap, date: fmtDate(s.generatedAt, lang), compared: s.compared.toLocaleString("fr-FR") };
  return { title: { absolute: `${o.title(month(lang))} · Paramini` }, description: o.description(v), alternates: alternates(lang, "/observatoire") };
}

export default async function Observatory({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const s = stats();
  const o = observatory[lang];
  const date = fmtDate(s.generatedAt, lang);
  const v = { products: s.products.toLocaleString("fr-FR"), shops: s.shops, gap: s.gap, date, compared: s.compared.toLocaleString("fr-FR") };
  const leaders = marketLeaders(getCatalog().products, Date.now()).slice(0, 10);
  const cats = CATEGORY_IDS.filter((c) => c !== "autres").map((c) => ({ c, ...listStats({ category: c }) })).filter((x) => x.compared >= 20);
  const spread = getCatalog()
    .products.filter((p) => p.inStockCount >= 8 && p.images.length && savings(p) > 0 && savings(p) < 0.6 && !/coffret|pack|offert|\+/i.test(p.title))
    .sort((a, b) => savings(b) - savings(a))
    .slice(0, 15);
  const kpis: [string, string][] = [
    [v.products, o.kProducts],
    [String(s.shops), o.kShops],
    [v.compared, o.kCompared],
    [`${s.gap} %`, o.kGap],
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: o.nav }]} />
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{o.title(month(lang))}</h1>
      <p className="mt-2 max-w-3xl leading-relaxed">{o.lead(v)}</p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{o.keyTitle}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {kpis.map(([val, label]) => (
            <div key={label} className="rounded-lg border border-line p-4">
              <dt className="text-2xl font-semibold num">{val}</dt>
              <dd className="mt-0.5 text-sm text-ink-soft">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {leaders.length > 0 && (
        <section id="classement" className="mt-10 scroll-mt-40">
          <h2 className="text-xl font-semibold">{t.ranking}</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t.rankingMethod}</p>
          <table className="mt-4 w-full text-sm">
            <thead className="bg-brand-tint">
              <tr>{[t.shop, t.wins, t.coverage].map(label => <th key={label} className="p-2 text-start">{label}</th>)}</tr>
            </thead>
            <tbody>
              {leaders.map(row => (
                <tr key={row.shop} className="border-b border-line">
                  <td className="p-2"><Link className="block py-1 text-brand underline" href={lp(lang, "/recherche") + "?shop=" + encodeURIComponent(row.shop)}>{getShop(row.shop)?.name ?? row.shop}</Link></td>
                  <td className="p-2 font-semibold">{row.wins}</td>
                  <td className="p-2">{row.compared}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-lg font-semibold">{o.catTitle}</h2>
        <ul className="mt-3 space-y-1.5 leading-relaxed">
          {cats.map((x) => (
            <li key={x.c}>{o.sentence(t.catNames[x.c], x.gap, x.topShop || "", x.topShopPct)}</li>
          ))}
        </ul>
        <div className="mt-4 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-mist text-xs text-ink-soft">
              <tr>
                <th className="px-3 py-2.5 text-start font-medium">{o.colCat}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colProducts}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colCompared}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colGap}</th>
                <th className="px-3 py-2.5 text-start font-medium">{o.colTop}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {cats.map((x) => (
                <tr key={x.c}>
                  <td className="px-3 py-2">
                    <Link href={lp(lang, `/categorie/${x.c}`)} className="hover:text-brand hover:underline">
                      {t.catNames[x.c]}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-end num">{x.count.toLocaleString("fr-FR")}</td>
                  <td className="px-3 py-2 text-end num">{x.compared.toLocaleString("fr-FR")}</td>
                  <td className="px-3 py-2 text-end font-semibold num">{x.gap} %</td>
                  <td className="px-3 py-2">{x.topShop ? `${x.topShop} (${x.topShopPct} %)` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">{o.spreadTitle}</h2>
        <p className="text-sm text-ink-soft">{o.spreadSub}</p>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-mist text-xs text-ink-soft">
              <tr>
                <th className="px-3 py-2.5 text-start font-medium">{o.colProduct}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colMin}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colMax}</th>
                <th className="px-3 py-2.5 text-end font-medium">{o.colGap}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {spread.map((p) => {
                const best = p.offers.find((x) => x.inStock);
                return (
                  <tr key={p.id}>
                    <td className="px-3 py-2">
                      <Link href={lp(lang, `/produit/${p.slug}`)} className="hover:text-brand hover:underline" dir="auto">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-end num">
                      {fmt(p.minPrice)} DT <span className="block text-xs text-ink-soft">{best ? getShop(best.shop)?.name : ""}</span>
                    </td>
                    <td className="px-3 py-2 text-end num">{fmt(p.maxPrice)} DT</td>
                    <td className="px-3 py-2 text-end font-semibold text-deal num">{Math.round(savings(p) * 100)} %</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section id="methode" className="mt-8 scroll-mt-36 rounded-2xl bg-mist p-5">
        <h2 className="text-lg font-bold">{lang==="ar"?"كيفاش نحسبو فرق الأسعار؟":"Comment est calculé l’écart de prix ?"}</h2>
        <p className="mt-2 text-sm leading-relaxed">{lang==="ar"
          ? "يوم "+date+"، لقينا "+v.compared+" منتج عند زوز متاجر على الأقل. لكل منتج نقسم الفرق بين أعلى وأقل سعر على أعلى سعر، وبعد نحسب المعدّل. التوصيل موش داخل في الحساب."
          : "Au "+date+", "+v.compared+" références ont au moins deux offres en stock. Pour chacune, nous divisons la différence entre prix maximal et prix minimal par le prix maximal. La moyenne donne le même poids à chaque référence, hors livraison."}</p>
        <p className="mt-2 text-sm">{lang==="ar"?"العروض المموّلة ما تبدّلش ترتيب الأسعار.":"Le financement d’un encart ne change pas le classement des prix."}</p>
        <p className="mt-3 border-t border-line pt-3 text-sm">{o.cite(date)}</p>
      </section>
      <p className="mt-3">
        <Link href={lp(lang, "/a-propos")} className="text-brand hover:underline">
          {o.method}
        </Link>
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: o.title(month(lang)),
          description: o.description(v),
          url: abs(lang, "/observatoire"),
          inLanguage: lang === "ar" ? "ar-TN" : "fr-TN",
          dateModified: s.generatedAt,
          spatialCoverage: { "@type": "Country", name: "Tunisie" },
          creator: { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL },
          isAccessibleForFree: true,
          variableMeasured: [o.kProducts, o.kShops, o.colGap],
        }}
      />
    </div>
  );
}
