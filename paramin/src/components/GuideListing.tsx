import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide, guideLabel, guidesForCategory, guidesForProduct } from "@/content/guides";
import { activeShops, fmt, formatFamily, getCatalog, guideIds, guideProducts, pricePerUnit } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, hasCatalogFilter, listingSeo, lp, type Lang } from "@/lib/site";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import Breadcrumbs from "./Breadcrumbs";
import Faq from "./Faq";
import GuideAd from "./GuideAd";
import JsonLd from "./JsonLd";
import Results, { type ListParams } from "./Results";
import ShareButtons from "./ShareButtons";
import SponsoredBlock from "./SponsoredBlock";

const AD_GUIDES = ["creme-solaire-visage", "spray-solaire-corps", "serum-vitamine-c", "acide-hyaluronique", "gel-nettoyant-visage", "eau-micellaire", "creme-hydratante-visage", "deodorant"];
const monthLabel = (lang: Lang) => new Date().toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-FR", { month: "long", year: "numeric", timeZone: "Africa/Tunis" });

export function guideMetadata(lang: Lang, slug: string, params: ListParams = {}): Metadata {
  const g = getGuide(slug);
  if (!g) return {};
  const { t } = getT(lang);
  const d = guideProducts(g.cat, g.match, g.exclude);
  const listing = listingSeo(lang, `/guide/${slug}`, params, d.count);
  const title = t.guideMetaTitle(g[lang].name, monthLabel(lang));
  return {
    title: { absolute: `${title}${listing.suffix} · Paramini` },
    description: d.min == null ? g[lang].intro : t.guideDescription(guideLabel(g, lang), d.compared, fmt(d.min)),
    alternates: listing.alternates,
    robots: listing.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, url: lp(lang, `/guide/${slug}`) },
  };
}

export default async function GuideListing({ lang, slug, params = {} }: { lang: Lang; slug: string; params?: ListParams }) {
  const g = getGuide(slug);
  if (!g) notFound();
  const { t } = getT(lang);
  const ar = lang === "ar";
  const txt = g[lang];
  const cur = ar ? "د.ت" : "DT";
  const d = guideProducts(g.cat, g.match, g.exclude);
  const shops = activeShops().length;
  const date = fmtDate(getCatalog().generatedAt, lang);
  const plain = !hasCatalogFilter(params);
  const faq = [
    ...(d.topShop ? [{ q: t.guideFaqWhere(txt.name), a: t.guideFaqWhereA(d.topShop, d.topShopPct, d.compared) }] : []),
    ...(d.min != null ? [{ q: t.guideFaqPrice(txt.name), a: t.guideFaqPriceA(fmt(d.min), fmt(d.max), fmt(d.median)) }] : []),
    { q: t.guideFaqUpdate, a: t.guideFaqUpdateA(date, shops) },
  ];
  const units = d.items.flatMap((item) => {
    const unit = pricePerUnit(item);
    const family = formatFamily(item);
    if (!unit || !family || !item.minPrice || unit.unit === "u" || (item.medianPrice && item.minPrice < item.medianPrice * 0.4)) return [];
    return [{ item, unit, family }];
  });
  const first = units.find((a) => units.some((b) => a.family === b.family && a.unit.unit === b.unit.unit && a.item.size !== b.item.size));
  const pair = first ? units.filter((b) => b.family === first.family && b.unit.unit === first.unit.unit).sort((a, b) => a.unit.value - b.unit.value) : [];
  const sponsor = plain ? pickSponsor(await getSponsorships(), "guide", g.cat) : null;
  const paid = sponsor ? await sponsorProducts(sponsor, g.cat, 4, undefined, (p) => guidesForProduct(p).includes(g)) : [];
  const siblings = guidesForCategory(g.cat).filter((x) => x.slug !== g.slug);
  const others = GUIDES.filter((x) => x.cat !== g.cat).slice(0, 8);
  const pill = "inline-flex min-h-10 items-center whitespace-nowrap rounded-full border border-line px-3.5 text-sm font-medium hover:border-brand hover:text-brand";

  return (
    <>
      {plain ? <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: t.guideH1(txt.name), description: txt.intro, inLanguage: ar ? "ar-TN" : "fr-TN", url: abs(lang, `/guide/${slug}`), dateModified: getCatalog().generatedAt, publisher: { "@type": "Organization", name: "Paramini", url: abs(lang, "/") } }} /> : null}
      <div data-guide-prices>
        <Results
          lang={lang}
          basePath={`/guide/${slug}`}
          params={params}
          fixed={{ category: g.cat }}
          only={guideIds(g.cat, g.match, g.exclude)}
          title={t.guideH1(txt.name)}
          schema
          shortcuts={siblings.length ? (
            <nav aria-label={t.subAisles} className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4">
              <Link prefetch={false} href={lp(lang, `/categorie/${g.cat}`)} className={pill}>{t.wholeAisle(t.catNames[g.cat])}</Link>
              {siblings.map((x) => <Link key={x.slug} prefetch={false} href={lp(lang, `/guide/${x.slug}`)} className={pill}>{guideLabel(x, lang)}</Link>)}
            </nav>
          ) : null}
          after={plain ? (
            <div className="space-y-8">
              <section className="border-t border-line pt-6">
                <h2 className="pm-display text-2xl">{t.guideTips}</h2>
                <p className="mt-3 max-w-3xl leading-relaxed">{txt.intro}</p>
                {d.min != null ? <p className="mt-3 max-w-3xl leading-relaxed">{t.guideData({ n: d.count, c: d.compared, s: shops, min: fmt(d.min), max: fmt(d.max), shop: d.topShop || "", pct: d.topShopPct, date })}</p> : null}
                <ul className="mt-3 max-w-3xl list-disc space-y-1.5 ps-5 leading-relaxed">
                  {txt.tips.map((x) => <li key={x}>{x}</li>)}
                </ul>
              </section>
              <aside className="rounded-lg bg-brand-tint p-4 text-brand-deep sm:p-5">
                <h2 className="text-lg font-semibold">{t.formatTitle}</h2>
                <p className="mt-1 text-sm">{t.formatHelp}</p>
                {pair.length ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {pair.map(({ item, unit }) => (
                      <Link prefetch={false} className="rounded-lg bg-paper p-3 text-sm hover:underline" href={lp(lang, `/produit/${item.slug}`)} key={item.id}>
                        <bdi>{item.title}</bdi>
                        <strong className="mt-1 block"><bdi>{fmt(item.minPrice)} {cur} · {fmt(unit.value)} {cur} {t.perUnit[unit.unit]}</bdi></strong>
                      </Link>
                    ))}
                  </div>
                ) : <p className="mt-2 text-sm">{t.formatExample}</p>}
                <Link prefetch={false} href={lp(lang, `/baisses-de-prix?cat=${g.cat}`)} className="mt-2 inline-block py-2 text-sm font-semibold underline">{t.aisleDrops}</Link>
              </aside>
              {sponsor && paid.length >= 2 ? <SponsoredBlock s={sponsor} products={paid} placement="guide" lang={lang} compact /> : null}
              <ShareButtons url={abs(lang, `/guide/${slug}`)} text={t.guideH1(txt.name)} labels={{ share: t.share, whatsapp: t.shareWhatsapp, facebook: t.shareFacebook, copy: t.copyLink, copied: t.copied }} />
              <section>
                <h2 className="mb-3 text-lg font-semibold">{t.guideOthers}</h2>
                <ul className="flex flex-wrap gap-2">
                  {others.map((x) => <li key={x.slug}><Link prefetch={false} href={lp(lang, `/guide/${x.slug}`)} className={pill}>{guideLabel(x, lang)}</Link></li>)}
                </ul>
              </section>
            </div>
          ) : null}
        >
          <Breadcrumbs lang={lang} prefetch={false} items={[{ name: t.home, path: "/" }, { name: t.catNames[g.cat], path: `/categorie/${g.cat}` }, { name: guideLabel(g, lang), path: `/guide/${slug}` }]} />
        </Results>
      </div>
      {plain ? <Faq title={t.faqTitle} items={faq} /> : null}
      {plain && paid.length < 2 && AD_GUIDES.includes(g.slug) ? <GuideAd key={g.slug} lang={lang} /> : null}
    </>
  );
}
