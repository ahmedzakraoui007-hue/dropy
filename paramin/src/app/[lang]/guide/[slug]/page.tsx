import { guidesForProduct } from "@/content/guides";
import GuideAd from "@/components/GuideAd";
import ShareButtons from "@/components/ShareButtons";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { activeShops, fmt, getCatalog, getShop, guideProducts, pricePerUnit, formatFamily, savings } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, LANGS, lp, type Lang } from "@/lib/site";
import { GUIDES, getGuide } from "@/content/guides";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductImage from "@/components/ProductImage";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => GUIDES.map((g) => ({ lang, slug: g.slug })));

const monthLabel = (lang: Lang) => new Date().toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-FR", { month: "long", year: "numeric", timeZone: "Africa/Tunis" });

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  const { t } = getT(lang);
  const d = guideProducts(g.cat, g.match, g.exclude);
  const title = t.guideMetaTitle(g[lang].name, monthLabel(lang));
  return { title: { absolute: `${title} · Paramini` }, description: d.min==null?g[lang].intro:lang==="ar"?g[lang].name+" في تونس. "+d.compared+" منتج لدى متجرين على الأقل، من "+fmt(d.min)+" د.ت. قارن الأحجام والتوصيل.":g[lang].name+" en Tunisie dès "+fmt(d.min)+" DT. "+d.compared+" références chez au moins deux vendeurs. Comparez les formats et le coût de livraison.", alternates: alternates(lang, `/guide/${slug}`), openGraph: { title, url: lp(lang, `/guide/${slug}`) } };
}

export default async function GuidePage({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const { t } = getT(lang);
  const txt = g[lang];
  const d = guideProducts(g.cat, g.match, g.exclude);
  const shops = activeShops().length;
  const date = fmtDate(getCatalog().generatedAt, lang);
  const faq = [
    ...(d.topShop ? [{ q: t.guideFaqWhere(txt.name), a: t.guideFaqWhereA(d.topShop, d.topShopPct, d.compared) }] : []),
    ...(d.min != null ? [{ q: t.guideFaqPrice(txt.name), a: t.guideFaqPriceA(fmt(d.min), fmt(d.max), fmt(d.median)) }] : []),
    { q: t.guideFaqUpdate, a: t.guideFaqUpdateA(date, shops) },
  ];
  const ar=lang==="ar";
  const units=d.items.flatMap(item=>{
    const unit=pricePerUnit(item);
    const family=formatFamily(item);
    if(!unit || !family || !item.minPrice || unit.unit==="u" || (item.medianPrice && item.minPrice<item.medianPrice*0.4))return [];
    return [{item,unit,family}];
  });
  const first=units.find(a=>units.some(b=>a.family===b.family && a.unit.unit===b.unit.unit && a.item.size!==b.item.size));
  const pair=first?units.filter(b=>b.family===first.family && b.unit.unit===first.unit.unit).sort((a,b)=>a.unit.value-b.unit.value):[];
  const sponsor = pickSponsor(await getSponsorships(), "guide", g.cat);
  const paid = sponsor ? await sponsorProducts(sponsor, g.cat, 4, undefined, p => guidesForProduct(p).includes(g)) : [];
  const others = GUIDES.filter((x) => x.slug !== g.slug && x.cat === g.cat).concat(GUIDES.filter((x) => x.cat !== g.cat)).slice(0, 8);
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-5">
        <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.guidesNav, path: "/guides" }, { name: txt.name }]} />
        <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{t.guideH1(txt.name)}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed">{t.guideData({ n: d.count, c: d.compared, s: shops, min: fmt(d.min), max: fmt(d.max), shop: d.topShop || "", pct: d.topShopPct, date })}</p>

        <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:t.guideH1(txt.name),description:txt.intro,inLanguage:ar?"ar-TN":"fr-TN",url:abs(lang,"/guide/"+slug),dateModified:getCatalog().generatedAt,publisher:{"@type":"Organization",name:"Paramini",url:abs(lang,"/")}}}/>
        <section data-guide-prices className="pt-4">
          <h2 className="mb-3 border-b border-line pb-2 text-lg font-semibold md:text-xl">{t.guideTable(txt.name)}</h2>
          <div className="overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead className="hidden bg-mist text-xs text-ink-soft md:table-header-group">
                <tr>
                  <th className="px-4 py-2.5 text-start font-medium">{t.colProduct}</th>
                  <th className="px-4 py-2.5 text-start font-medium">{t.colLowest}</th>
                  <th className="px-4 py-2.5 text-end font-medium">{t.colHighest}</th>
                  <th className="px-4 py-2.5 text-end font-medium">{t.colGap}</th>
                  <th className="px-4 py-2.5 text-end font-medium">{t.colParas}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {d.items.map((p) => {
                  const best = p.offers.find((o) => o.inStock);
                  const gap = (p.maxPrice ?? 0) - (p.minPrice ?? 0);
                  return (
                    <tr key={p.id} className="hover:bg-mist/60">
                      <td className="px-4 py-3">
                        <Link href={lp(lang, `/produit/${p.slug}`)} className="flex items-center gap-3">
                          <span className="size-20 shrink-0 sm:size-24">
                            <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs uppercase text-ink-soft">{p.brand}</span>
                            <span className="line-clamp-2 hover:text-brand" dir="auto">
                              {p.title}
                            </span>
                            <span className="mt-1 block text-xs text-ink-soft md:hidden">
                              <b className="font-semibold text-brand num">{fmt(p.minPrice)} DT</b> {t.at} {best ? getShop(best.shop)?.name : ""}
                              {gap > 0 ? <span className="text-deal num"> · −{fmt(gap)} DT</span> : null}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <span className="block font-semibold text-brand num">{fmt(p.minPrice)} DT</span>
                        <span className="text-xs text-ink-soft">{best ? getShop(best.shop)?.name : ""}</span>
                      </td>
                      <td className="hidden px-4 py-3 text-end text-ink-soft md:table-cell num">{fmt(p.maxPrice)} DT</td>
                      <td className="hidden px-4 py-3 text-end font-semibold text-deal md:table-cell num">{gap > 0 ? `−${Math.round(savings(p) * 100)} %` : "—"}</td>
                      <td className="hidden px-4 py-3 text-end text-ink-soft md:table-cell num">{p.inStockCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">{txt.intro}</p>
        <aside className="mt-5 rounded-2xl bg-brand-tint p-4 text-brand-deep">
          <h2 className="font-semibold">{ar?"كيف تقارن قبل الشراء؟":"Quel format revient moins cher ?"}</h2>
          <p className="mt-1 text-sm">{ar?"قارن نفس التركيبة والحجم. إذا اختلف الحجم، احسب سعر 100 مل أو 100 غ، ثم أضف التوصيل.":"Vérifiez la formule et la contenance. À formule identique, comparez le prix pour 100 ml ou 100 g, puis ajoutez la livraison."}</p>
          {pair.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{pair.map(({item,unit})=><Link prefetch={false} className="rounded-xl bg-paper p-3 text-sm hover:underline" href={lp(lang,"/produit/"+item.slug)} key={item.id}>
            <bdi>{item.title}</bdi>
            <strong className="mt-1 block"><bdi>{fmt(item.minPrice)} {ar?"د.ت":"DT"} · {fmt(unit.value)} {ar?"د.ت":"DT"} {t.perUnit[unit.unit]}</bdi></strong>
          </Link>)}</div>:
            <p className="mt-2 text-sm">{ar?"مثال حسابي. منتج بـ 29 د.ت مع 8 د.ت توصيل يكلّف 37 د.ت، أي أكثر من 34 د.ت مع توصيل مجاني.":"Exemple de calcul. Un article à 29 DT avec 8 DT de livraison revient à 37 DT. Le même article à 34 DT livré gratuitement coûte 3 DT de moins."}</p>}
          <Link href={lp(lang,"/baisses-de-prix?cat="+g.cat)} className="mt-2 inline-block py-2 text-sm font-semibold underline">{ar?"تراجع الأسعار في هذا القسم":"Voir les baisses de prix de cette catégorie"}</Link>
        </aside>
        <ShareButtons url={abs(lang,"/guide/"+slug)} text={t.guideH1(txt.name)} labels={{ share:t.share, whatsapp:t.shareWhatsapp, facebook:t.shareFacebook, copy:t.copyLink, copied:t.copied }}/>


        {sponsor && paid.length >= 2 ? (
          <div className="pt-8">
            <SponsoredBlock s={sponsor} products={paid} placement="guide" lang={lang} compact />
          </div>
        ) : null}

        <section className="pt-8">
          <h2 className="mb-2 text-lg font-semibold">{t.guideTips}</h2>
          <ul className="max-w-3xl list-disc space-y-1.5 ps-5 text-sm leading-relaxed">
            {txt.tips.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>

        <section className="pt-8">
          <h2 className="mb-3 text-lg font-semibold">{t.guideOthers}</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {others.map((x) => (
              <li key={x.slug}>
                <Link href={lp(lang, `/guide/${x.slug}`)} className="inline-block rounded-full border border-line px-3 py-1 hover:border-brand hover:text-brand">
                  {x[lang].name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Faq title={t.faqTitle} items={faq} />
      {paid.length < 2 && ["creme-solaire-visage", "spray-solaire-corps", "serum-vitamine-c", "acide-hyaluronique", "gel-nettoyant-visage", "eau-micellaire", "creme-hydratante-visage", "deodorant"].includes(g.slug) && <GuideAd key={g.slug} lang={lang} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: t.guideH1(txt.name), url: abs(lang, `/guide/${g.slug}`), itemListElement: d.items.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(lang, `/produit/${p.slug}`), name: p.title })) }} />
    </>
  );
}
