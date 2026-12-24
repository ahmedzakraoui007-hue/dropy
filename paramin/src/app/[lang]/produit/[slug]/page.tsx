import { alternatives } from "@/lib/alternatives";
import ProductImage from "@/components/ProductImage";
import { WatchButton } from "@/components/WatchList";
import { CONTACT_EMAIL } from "@/lib/site";
import { Remember } from "@/components/RecentlyViewed";
import { OfferOrder, OrderedRows } from "@/components/OfferOrder";
import SponsoredBlock from "@/components/SponsoredBlock";
import { getSponsorships, pickSponsor, sponsorProducts } from "@/lib/sponsors";
import type { Metadata } from "next";
import Link from "next/link";
import { findByEan } from "@/lib/catalog";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { ExternalLink, Gift, Truck } from "lucide-react";
import ShopAvatar from "@/components/ShopAvatar";
import StickyBuy from "@/components/StickyBuy";
import FavButton from "@/components/FavButton";
import { brandCategories, displayPrice, fmt, usualSaving, getCatalog, getProduct, getShop, otherSizes, pricePerUnit, resolveProduct, search } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { abs, alternates, fullImage, lp, type Lang } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import PhotoZoom from "@/components/PhotoZoom";
import Breadcrumbs from "@/components/Breadcrumbs";
import ShareButtons from "@/components/ShareButtons";
import { validGtin } from "@/lib/market";
import JsonLd from "@/components/JsonLd";
import ViewBeacon from "@/components/ViewBeacon";
import { Suspense as FeedbackBoundary } from "react";
import Feedback from "@/components/Feedback";
import PartnerRatings from "@/components/PartnerRatings";
import PriceHistory from "@/components/PriceHistory";
import { guidesForProduct } from "@/content/guides";
import PriceAlertForm from "@/components/PriceAlertForm";
import StockAlertForm from "@/components/StockAlertForm";
import { stockLabels } from "@/lib/stock-labels";
import { productHistory } from "@/lib/history";
import { getShopSettings } from "@/lib/shop-settings";
import { delivered, shippingOf } from "@/lib/shipping";
import { getPT } from "@/lib/i18n-partner";
import { productTitle } from "@/lib/seo-title";

export const revalidate = 86400;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "404", robots: { index: false } };
  const ar = lang === "ar";
  const price = p.minPrice != null ? fmt(p.minPrice) : null;
  const n = p.inStockCount || p.shopsCount;
  const title = productTitle(p.title, price, ar);
  const description = !price && p.offers.some(o=>o.unverified) ? (ar ? p.title+" في تونس. تثبّت من السعر والتوفّر لدى المتجر." : p.title+" en Tunisie. Prix et stock à confirmer chez le vendeur.") : ar
    ? `قارن سعر ${p.title} في ${n} بارافارماسي${price ? `، أرخص سعر ${price} د.ت` : ""}. الأسعار والمخزون محدثة.`
    : `Comparez le prix de ${p.title} dans ${n} parapharmacie${n > 1 ? "s" : ""} en Tunisie${price ? ` : le moins cher à ${price} DT` : ""}. Prix et stock mis à jour.`;
  return {
    title: { absolute: title },
    description,
    alternates: alternates(lang, `/produit/${slug}`),
    robots: p.shopsCount < 2 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website", url: lp(lang, `/produit/${slug}`) },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params;
  const r = resolveProduct(slug);
  if (r.redirect) permanentRedirect(lp(lang, `/produit/${r.redirect}`));
  if (!r.product) {
    const oldNames = new Map([
      ["lierac-coffret-serum-anti-taches-30ml-lift-integral-le-gel-creme-50ml-8cecc0a0", "Lierac coffret serum anti taches lift integral"],
      ["inhavix-tampon-impregne-77dd86ec", "Inhavix tampon imprégné"],
      ["chicco-biberon-perfect-5-240ml-rose-79e3cd75", "Chicco biberon Perfect 5 240ml rose"],
      ["xen-fertillo-dna-sachets-b-30-60-gelules-edebe352", "Xen Fertillo DNA sachets B 30 60 gélules"]
    ]);
    const q = oldNames.get(slug);
    if (q && search({ q, perPage: 1 }).items.length) redirect(lp(lang, "/recherche?q=" + encodeURIComponent(q)));
    notFound();
  }
  const [settings, sponsorships] = await Promise.all([getShopSettings(), getSponsorships()]);
  const p = { ...r.product, offers: r.product.offers.filter((o) => !settings[o.shop]?.excluded_products?.includes(r.product!.id)) };
  if (!p.offers.length) notFound();
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const pt = getPT(lang);
  const c = getCatalog();
  const inStock = p.offers.filter((o) => o.inStock);
  const uncertain=!inStock.length && p.offers.some(o=>o.unverified);
  const comparison = !p.ean && p.size === "200ml" && /^a[- ]?derma exomega control creme (?:emoll?i[ae]nte )?200 ?ml$/i.test(p.title.normalize("NFD").replace(/\p{M}/gu, ""))
    ? findByEan("3282770149678") : null;
  const comparable = comparison?.offers.filter(o=>o.inStock && !settings[o.shop]?.excluded_products?.includes(comparison.id)).length ?? 0;
  const unavailable=uncertain?(lang==="ar"?"السعر والتوفّر يحتاجان إلى تأكيد من المتجر.":"Prix et stock à confirmer chez le vendeur. Derniers relevés ci-dessous."):t.noStockText(p.title, fmtDate(c.generatedAt,lang));
  const shown = inStock.length ? inStock : p.offers;
  const gone = inStock.length ? p.offers.filter((o) => !o.inStock) : [];
  const ship = new Map(shown.map((o) => [o.shop, delivered(o.price, shippingOf(o.shop, settings[o.shop]))]));
  const bestKnown = inStock.reduce<{ shop: string; total: number } | null>((m, o) => {
    const total = ship.get(o.shop)?.total;
    return total != null && (!m || total < m.total) ? { shop: o.shop, total } : m;
  }, null);
  const bestDelivered = bestKnown && inStock.every((o) => o.price >= bestKnown.total || ship.get(o.shop)?.total != null) ? bestKnown : null;
  const cheapest = inStock[0];
  const priceWarning = inStock.length >= 4 && cheapest.price < inStock[Math.floor(inStock.length/2)].price * 0.4;
  const priciest = inStock[inStock.length - 1];
  const diff = cheapest && priciest && priciest.price > cheapest.price ? priciest.price - cheapest.price : 0;
  const pct = diff && priciest ? Math.round((diff / priciest.price) * 100) : 0;
  const usual = usualSaving(p);
  const giftDeal = cheapest && !cheapest.gift ? inStock.find((o) => o.gift && o.price <= Math.min(cheapest.price * 1.05, cheapest.price + 3)) ?? null : null;
  const avg = inStock.length ? inStock.reduce((a, o) => a + o.price, 0) / inStock.length : null;
  const ppu = pricePerUnit(p, cheapest?.price ?? null);
  const cheaper=alternatives(p,c.products,settings,cheapest?.price);
  const sizes = otherSizes(r.product).flatMap(s=>{
    const offer=s.offers.find(o=>o.inStock && !settings[o.shop]?.excluded_products?.includes(s.id) && Date.parse(o.checkedAt??"")>=Date.now()-72*3600000);
    if(!offer || (s.inStockCount>=4 && s.medianPrice && offer.price<s.medianPrice*0.4))return [];
    const unit=pricePerUnit(s,offer.price);
    const relative=ppu && unit && ppu.unit===unit.unit && !priceWarning && Date.parse(cheapest?.checkedAt??"")>=Date.now()-72*3600000 ? unit.value/ppu.value : null;
    return [{...s,price:offer.price,unit,relative}];
  }).sort((a,b)=>(a.relative??Infinity)-(b.relative??Infinity)||a.price-b.price);
  const saving=sizes[0]?.relative!=null ? Math.floor(100*(1-sizes[0].relative)) : 0;
  const similar = search({ category: p.category, brand: p.brandSlug ?? undefined, perPage: 14, onlyCompared: true })
    .items.filter((x) => x.id !== p.id && !sizes.some((s) => s.id === x.id))
    .slice(0, 6);
  function checked(date?: string | null) {
    if (!date || !Number.isFinite(Date.parse(date))) return t.unknownDate;
    const stale = Date.now() - Date.parse(date) > 72 * 3600000;
    return fmtDate(date, lang, true) + (stale ? " · " + t.checkPrice : "");
  }
  const today = fmtDate(c.generatedAt, lang);
  const shopName = (id: string) => getShop(id)?.name ?? id;
  const url = abs(lang, `/produit/${p.slug}`);
  const sponsor = pickSponsor(sponsorships, "product", p.category, p.brandSlug);

  const extras = (
    <>
          <div className="mt-4">
            <ShareButtons url={url} text={t.shareText(p.title, fmt(displayPrice(p)))} labels={{ share: t.share, whatsapp: t.shareWhatsapp, facebook: t.shareFacebook, copy: t.copyLink, copied: t.copied }} />
          </div>

          {sizes.length ? (
            <div id="formats" className="mt-6 scroll-mt-28">
              <p className="text-sm font-medium">{t.otherSizes}</p>
              <ul className="mt-2 divide-y divide-line rounded-md border border-line text-sm">
                {sizes.slice(0, 5).map((s) => (
                  <li key={s.id}>
                    <Link href={lp(lang, `/produit/${s.slug}`)} className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-mist">
                      <span className="min-w-0 break-words" dir="auto">{s.title}</span>
                      <span className="shrink-0 font-medium num">{fmt(s.price)} {cur}
                        {s.unit && <small className="block text-ink-soft">{fmt(s.unit.value)} {cur} {t.perUnit[s.unit.unit]}</small>}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
    </>
  );

  const history = productHistory(p.id);
  const atLow = cheapest && Date.parse(cheapest.checkedAt ?? "") >= Date.now() - 72 * 3600000 &&
    history.series.length > 1 && Date.parse(history.series[0][0]) <= Date.now() - 30 * 86400000 &&
    history.low30 && history.high30 && cheapest.price <= history.low30[1] && cheapest.price < history.high30[1];

  const targetLow = !priceWarning && history.low30 && cheapest && history.low30[1]<cheapest.price && history.series.length>1 && Date.parse(cheapest.checkedAt??"")>=Date.now()-72*3600000 ? history.low30[1] : undefined;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    url,
    image: p.images.slice(0, 3).map(fullImage),
    ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
    sku: p.id,
    ...(p.ean && validGtin(p.ean) ? { ["gtin" + p.ean.length]: p.ean } : {}),
    category: t.catNames[p.category],
    offers: uncertain?undefined:{
      "@type": "AggregateOffer",
      priceCurrency: "TND",
      lowPrice: (cheapest ?? p.offers[0]).price.toFixed(3),
      highPrice: (priciest ?? p.offers[p.offers.length - 1]).price.toFixed(3),
      offerCount: shown.length,
      availability: inStock.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      offers: shown.map((o) => ({
        "@type": "Offer",
        price: o.price.toFixed(3),
        priceCurrency: "TND",
        availability: o.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: o.url,
        seller: { "@type": "Organization", name: shopName(o.shop), url: getShop(o.shop)?.url },
      })),
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 pb-24 md:pb-6">
      <Breadcrumbs
        lang={lang}
        items={[
          { name: t.home, path: "/" },
          { name: t.catNames[p.category], path: `/categorie/${p.category}` },
          ...(p.brand && p.brandSlug ? [{ name: p.brand, path: `/marque/${p.brandSlug}` }] : []),
          { name: p.title, path: `/produit/${p.slug}` },
        ]}
      />

      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-2 md:gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10 [&>*]:min-w-0">
        <div className="mx-auto aspect-square w-full max-w-[240px] overflow-hidden rounded-3xl border border-line bg-paper p-2 shadow-sm md:max-w-none md:p-8">
          <PhotoZoom key={p.id} images={p.images} title={p.title} ar={lang==="ar"}/>
        </div>

        <div className="contents md:block">
          <div className="self-center">
          {p.brand && p.brandSlug ? (
            <Link href={lp(lang, `/marque/${p.brandSlug}`)} className="text-sm uppercase text-ink-soft hover:text-brand hover:underline">
              {p.brand}
            </Link>
          ) : null}
          <Remember brand={p.brand || undefined} brandSlug={p.brandSlug || undefined} slug={p.slug} title={p.title}/>
          <h1 dir="auto" className="mt-0.5 break-words text-xl font-semibold leading-snug md:text-[28px]">{p.title}</h1>
          {comparison && comparison.id !== p.id && comparable > 1 && (
            <Link href={lp(lang, "/produit/" + comparison.slug)} className="mt-3 block rounded-xl bg-brand-tint p-3 text-sm font-semibold text-brand-deep hover:underline">
              {lang === "ar" ? "منتج مشابه" : "Référence similaire"} · <bdi>{comparison.title}</bdi> · {t.offerCount(comparable)}
            </Link>
          )}
          <PartnerRatings p={p} lang={lang} />
          </div>
          <p className="col-span-full order-last mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
            {p.size ? (
              <span>
                {t.size} : <span className="text-ink num">{p.size.replace(/u$/, " u.")}</span>
              </span>
            ) : null}
            {p.ean ? (
              <span>
                {t.ean} : <span className="text-ink num">{p.ean}</span>
              </span>
            ) : null}
            <Link href={lp(lang, `/categorie/${p.category}`)} className="text-brand hover:underline">
              {t.catNames[p.category]}
            </Link>
            {p.brand && p.brandSlug && brandCategories(p.brandSlug).some(([cat]) => cat === p.category) ? (
              <Link href={lp(lang, `/marque/${p.brandSlug}/${p.category}`)} className="text-brand hover:underline">
                {t.allOfBrandIn(p.brand, t.catNames[p.category])}
              </Link>
            ) : null}
          </p>

          <div className="col-span-full order-1 mt-3 flex flex-wrap items-center gap-x-4">
            <FavButton id={p.id} price={cheapest?.price ?? null} add={t.favAdd} remove={t.favRemove} full />
            <WatchButton id={p.id} price={cheapest?.price??null} lang={lang}/>
            <Link href={lp(lang, "/favoris")} className="py-3 text-sm font-semibold text-brand underline underline-offset-4">{t.basket}</Link>
            {process.env.PARAMIN_ALERTS !== "0" && cheapest && <a href="#price-alert" className="py-3 text-sm font-semibold text-brand underline underline-offset-4">{t.alertTitle}</a>}
          </div>

          {cheapest ? (
            <div id="best-price" className="col-span-full mt-2 md:mt-5 rounded-3xl border border-brand/20 bg-gradient-to-br from-brand-tint via-paper to-paper p-4 shadow-sm md:p-5">
              <p className="text-sm text-ink-soft">
                {t.bestPrice} {t.at} <Link prefetch={false} href={lp(lang, "/paras/" + cheapest.shop)} className="font-medium text-ink underline underline-offset-4">{shopName(cheapest.shop)}</Link>
              </p>
              {priceWarning && <p className="my-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">{lang==="ar"?"السعر أقل بكثير من المتاجر الأخرى. تثبّت من السعر والحجم لدى البائع.":"Prix nettement plus bas qu’ailleurs. Vérifiez le montant et le format chez le vendeur."}</p>}
              <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[36px] font-bold leading-none text-brand num">{fmt(cheapest.price)} {cur}</p>
                  <p className="mt-2 text-sm text-ink-soft">{ship.get(cheapest.shop)?.total == null ? (cheapest.shop==="mypharmacy" ? (lang==="ar"?"مصاريف التوصيل تظهر في سلّة MyPharmacy":"Livraison calculée dans le panier MyPharmacy") : cheapest.shop==="soinbeaute" ? (lang==="ar"?"التوصيل حسب المنطقة عند الطلب":"Livraison selon la région, précisée à la commande") : t.unknownFee) : t.shipTotal(fmt(ship.get(cheapest.shop)?.total))}</p>
                  <p className="mt-1 text-xs text-ink-soft">{checked(cheapest.checkedAt)}</p>
                  {atLow && <p className="mt-2 text-sm font-semibold text-brand-deep">{t.recentLow}</p>}
                  {ppu ? (
                    <p className="mt-1.5 text-xs text-ink-soft num">
                      {fmt(ppu.value)} {cur} {t.perUnit[ppu.unit]}
                    </p>
                  ) : null}
                </div>
                <a href={`/go/${p.id}/${cheapest.shop}`} rel="nofollow sponsored noopener" target="_blank" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 sm:w-auto font-medium text-paper hover:bg-brand-deep">
                  {t.buyAt(shopName(cheapest.shop))} <ExternalLink className="h-4 w-4" />
                </a>
              </div>
              {bestKnown && bestKnown.shop !== cheapest.shop && (
                <a href={"/go/" + p.id + "/" + bestKnown.shop} target="_blank" rel="nofollow sponsored noopener"
                  className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-brand-tint px-4 py-3 text-brand-deep hover:underline">
                  <span>
                    <span className="block text-sm">{t.knownBest}</span>
                    <strong>{shopName(bestKnown.shop)} · <bdi>{fmt(bestKnown.total)} {cur}</bdi></strong>
                  </span>
                  <ExternalLink className="size-5 shrink-0" aria-hidden />
                </a>
              )}
              {inStock.length > 1 && <a className="mt-2 block py-3 text-center text-sm font-semibold text-brand underline underline-offset-4" href="#offres">{t.offerCount(inStock.length)}</a>}
              {giftDeal ? (
                <p className="mt-3 flex items-start gap-2 rounded-lg bg-deal-tint px-3 py-2 text-sm font-medium text-deal">
                  <Gift className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span dir="auto">{giftDeal.price - cheapest.price < 0.001 ? t.giftDealLineSame(shopName(giftDeal.shop), giftDeal.gift!) : t.giftDealLine(fmt(giftDeal.price - cheapest.price), shopName(giftDeal.shop), giftDeal.gift!)}</span>
                </p>
              ) : null}
              {usual.dt >= 0.5 && usual.pct <= 0.6 ? <p className="mt-3 border-t border-line pt-3 text-sm text-deal">{t.youSave(fmt(usual.dt), String(Math.round(usual.pct * 100)))}</p> : null}
            </div>
          ) : (
            <p className="col-span-full mt-5 rounded-lg border border-line bg-mist p-4 text-sm">{unavailable}</p>
          )}

        </div>
      </div>

      <section className="mt-10" aria-labelledby="offres">
        <h2 id="offres" className="scroll-mt-40 border-b border-line pb-2 text-lg font-semibold md:text-xl">
          {t.offersTitle} <span className="text-base font-normal text-ink-soft">· {t.offersSub(shown.length)}</span>
        </h2>
        <OfferOrder ar={lang==="ar"} totals={inStock.map(o => ship.get(o.shop)?.total ?? null)} labels={{ price: t.bareSort, total: t.deliveredSort, help: t.sortHelp }}>
        <ul className="mt-3 space-y-3 md:hidden">
          <OrderedRows>{shown.map((o) => {
            const best = o.inStock && o === cheapest;
            const d = ship.get(o.shop);
            const sh = shippingOf(o.shop, settings[o.shop]);
            const delta = cheapest && o.inStock ? o.price - cheapest.price : null;
            const fastest = o.inStock && bestDelivered && bestDelivered.shop === o.shop && !best;
            return (
              <li key={o.shop} className={`relative overflow-hidden rounded-2xl border bg-paper p-4 ${best ? "border-brand shadow-[0_6px_24px_-12px_rgba(6,122,52,0.55)] ring-1 ring-brand" : "border-line"}`}>
                {best ? <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-[#10a34a] to-[#0f766e]" aria-hidden /> : null}
                <div className="flex items-start gap-3">
                  <ShopAvatar id={o.shop} name={shopName(o.shop)} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[17px] font-semibold leading-tight">{shopName(o.shop)}</span>
                      {settings[o.shop]?.partner ? <span className="whitespace-nowrap rounded border border-brand px-1.5 py-0.5 text-[11px] font-medium text-brand">{pt.partnerBadge}</span> : null}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      <span className={o.inStock ? "font-medium text-brand" : "font-medium text-alert"}>{o.inStock ? t.inStock : o.unverified ? t.checkPrice : t.outOfStock}</span> · {checked(o.checkedAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className={`text-[22px] font-bold leading-none num ${best ? "text-brand" : ""}`}>{fmt(o.price)} {cur}</p>
                    {o.regular ? <p className="mt-1 text-xs text-ink-soft line-through num">{fmt(o.regular)} {cur}</p> : null}
                    {delta != null && delta > 0 ? <p className="mt-1 text-xs text-ink-soft num">+{fmt(delta)} {cur}</p> : null}
                  </div>
                </div>
                {best || fastest || giftDeal?.shop === o.shop ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {best ? <span className="rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-paper">{t.cheapest}</span> : null}
                    {fastest ? <span className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-semibold text-brand-deep">{t.cheapestDelivered}</span> : null}
                    {giftDeal?.shop === o.shop && cheapest ? <span className="rounded-full bg-deal px-2.5 py-1 text-xs font-semibold text-white">🎁 {o.price - cheapest.price < 0.001 ? t.giftDealSame : t.giftDealBadge(fmt(o.price - cheapest.price))}</span> : null}
                  </div>
                ) : null}
                <p className="mt-3 line-clamp-2 text-sm text-ink-soft" dir="auto">{o.name}</p>
                {o.gift ? (
                  <p className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-deal-tint px-2.5 py-1.5 text-sm font-medium text-deal">
                    <Gift className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="truncate" dir="auto">{t.giftIncluded(o.gift)}</span>
                  </p>
                ) : null}
                {o.inStock && d ? (
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-mist px-3 py-2.5 text-sm">
                    <span className="flex min-w-0 items-center gap-2 text-ink-soft">
                      <Truck className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                      {d.ship === 0 ? (
                        <span className="font-medium text-brand">{t.shipFree}</span>
                      ) : d.ship == null ? (
                        <span>{t.shipUnknown}</span>
                      ) : (
                        <span className="min-w-0">
                          {t.shipFee(fmt(d.ship))}
                          {sh.freeFrom != null ? <span className="block text-xs">{sh.strict ? (lang==="ar" ? "توصيل مجاني فوق 100 د.ت" : "Offerte au-delà de 100 DT") : t.shipFreeFrom(Number.isInteger(sh.freeFrom) ? String(sh.freeFrom) : fmt(sh.freeFrom))}</span> : null}
                        </span>
                      )}
                    </span>
                    {d.total != null && d.ship ? <span className={`shrink-0 font-semibold num ${bestDelivered?.shop === o.shop ? "text-brand" : "text-ink"}`}>{t.shipTotal(fmt(d.total))}</span> : null}
                  </div>
                ) : null}
                {o.inStock && <a href={`/go/${p.id}/${o.shop}`} rel="nofollow sponsored noopener" target="_blank" className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-base font-semibold active:scale-[0.99] ${best ? "bg-brand text-paper hover:bg-brand-deep" : "border-2 border-brand text-brand hover:bg-brand-tint"}`}>
                  {t.buyAt(shopName(o.shop))} <ExternalLink className="h-4 w-4" aria-hidden />
                </a>}
              </li>
            );
          })}</OrderedRows>
        </ul>
        <table className="mt-0 hidden w-full text-sm md:table">
          <thead className="text-xs text-ink-soft">
            <tr className="border-b border-line">
              <th className="py-2.5 pe-4 text-start font-medium">{t.colShop}</th>
              <th className="py-2.5 pe-4 text-start font-medium">{t.colName}</th>
              <th className="py-2.5 pe-4 text-start font-medium">{t.colStock}</th>
              <th className="py-2.5 pe-4 text-end font-medium">{t.colPrice}</th>
              <th className="py-2.5 pe-4 text-end font-medium">{t.vsBest}</th>
              <th className="py-2.5" />
            </tr>
          </thead>
          <tbody>
            <OrderedRows>{shown.map((o) => {
              const best = o.inStock && o === cheapest;
              const delta = cheapest && o.inStock ? o.price - cheapest.price : null;
              return (
                <tr key={o.shop} className={`border-b border-line ${best ? "bg-brand-tint" : ""}`}>
                  <td className={`py-3.5 pe-4 ${best ? "ps-3" : ""}`}>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <ShopAvatar id={o.shop} name={shopName(o.shop)} size={30} />
                      <span className="font-medium">{shopName(o.shop)}</span>
                      {best ? <span className="whitespace-nowrap rounded bg-brand px-1.5 py-0.5 text-[11px] font-medium text-paper">{t.cheapest}</span> : null}
                      {settings[o.shop]?.partner ? <span className="whitespace-nowrap rounded border border-brand px-1.5 py-0.5 text-[11px] font-medium text-brand">{pt.partnerBadge}</span> : null}
                      {o.inStock && bestDelivered && bestDelivered.shop === o.shop && !best ? <span className="whitespace-nowrap rounded border border-brand px-1.5 py-0.5 text-[11px] font-medium text-brand">{t.cheapestDelivered}</span> : null}
                      {giftDeal?.shop === o.shop && cheapest ? <span className="whitespace-nowrap rounded bg-deal px-1.5 py-0.5 text-[11px] font-medium text-white">🎁 {o.price - cheapest.price < 0.001 ? t.giftDealSame : t.giftDealBadge(fmt(o.price - cheapest.price))}</span> : null}
                    </span>
                  </td>
                  <td className="max-w-[22rem] py-3.5 pe-4 text-sm text-ink-soft">
                    <span className="line-clamp-1" title={o.name} dir="auto">
                      {o.name}
                    </span>
                    {o.gift ? (
                      <span className="mt-1 inline-flex max-w-full items-center gap-1 rounded-md bg-deal-tint px-1.5 py-0.5 text-xs font-medium text-deal">
                        <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span className="truncate" dir="auto">{t.giftIncluded(o.gift)}</span>
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3.5 pe-4">
                    <span className={`text-sm ${o.inStock ? "text-brand" : "text-alert"}`}>{o.inStock ? t.inStock : o.unverified ? t.checkPrice : t.outOfStock}</span>
                    <span className="block text-xs text-ink-soft">{checked(o.checkedAt)}</span>
                  </td>
                  <td className="py-3.5 pe-4 text-end">
                    <span className={`text-base font-semibold num ${best ? "text-brand" : ""}`}>{fmt(o.price)} {cur}</span>
                    {o.regular ? <span className="block text-xs text-ink-soft line-through num">{fmt(o.regular)} {cur}</span> : null}
                    {(() => {
                      const d = ship.get(o.shop);
                      const sh = shippingOf(o.shop, settings[o.shop]);
                      if (!o.inStock || !d) return null;
                      if (d.ship === 0) return <span className="block text-xs font-medium text-brand">{t.shipFree}</span>;
                      if (d.ship == null) return <span className="block text-xs text-ink-soft">{t.shipUnknown}</span>;
                      return (
                        <span className="block text-xs text-ink-soft">
                          {t.shipFee(fmt(d.ship))}
                          {sh.freeFrom != null ? ` · ${sh.strict ? (lang==="ar" ? "توصيل مجاني فوق 100 د.ت" : "Offerte au-delà de 100 DT") : t.shipFreeFrom(Number.isInteger(sh.freeFrom) ? String(sh.freeFrom) : fmt(sh.freeFrom))}` : ""}
                          <span className={`block font-medium num ${bestDelivered?.shop === o.shop ? "text-brand" : "text-ink"}`}>{t.shipTotal(fmt(d.total))}</span>
                        </span>
                      );
                    })()}
                  </td>
                  <td className="py-3.5 pe-4 text-end text-xs text-ink-soft num">{delta != null && delta > 0 ? `+${fmt(delta)} ${cur}` : ""}</td>
                  <td className={`py-3.5 text-end ${best ? "pe-3" : ""}`}>
                    {o.inStock && <a href={`/go/${p.id}/${o.shop}`} rel="nofollow sponsored noopener" target="_blank" className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-medium ${best ? "bg-brand text-paper hover:bg-brand-deep" : "border border-brand text-brand hover:bg-brand-tint"}`}>
                      {t.seeOffer} <ExternalLink className="h-3.5 w-3.5" />
                    </a>}
                  </td>
                </tr>
              );
            })}</OrderedRows>
          </tbody>
        </table>
        </OfferOrder>
        {gone.length ? (
          <details className="mt-4 rounded-lg border border-line">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-ink-soft hover:text-ink">{t.goneTitle(gone.length)}</summary>
            <p className="px-4 text-xs text-ink-soft">{t.goneSub}</p>
            <ul className="mt-2 divide-y divide-line border-t border-line text-sm">
              {gone.map((o) => (
                <li key={o.shop} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-ink-soft">
                  <span>
                    <span className="font-medium text-ink">{shopName(o.shop)}</span> · <span className="text-alert">{o.unverified?t.checkPrice:t.outOfStock}</span>
                  </span>
                  <span className="text-xs num">
                    {t.lastPrice} {fmt(o.price)} {cur} · {checked(o.checkedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <p className="mt-3 text-xs leading-relaxed text-ink-soft">{t.priceNote}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{t.shipNote}</p>
        {shown.some((o) => o.gift) ? <p className="mt-1 text-xs leading-relaxed text-ink-soft">{t.giftNote}</p> : null}
      </section>
      <div className="max-w-2xl">{extras}</div>

      <a href={"mailto:"+CONTACT_EMAIL+"?subject="+encodeURIComponent((lang==="ar"?"تثبّت من السعر · ":"Prix à vérifier · ")+p.title)+"&body="+encodeURIComponent(url+"\n"+(lang==="ar"?"المتجر والسعر المعروض":"Boutique et prix constaté"))} className="my-3 inline-flex min-h-11 items-center text-sm text-ink-soft underline">{lang==="ar"?"بلّغ عن سعر غالط":"Signaler un prix incorrect par e-mail"}</a>
      {cheapest && <div className="max-w-4xl">
              {(saving>0 || targetLow!=null) && <div className="mt-2 divide-y divide-line border-t border-line text-sm font-medium text-brand-deep">
                {saving>0 && <a href="#formats" className="block py-3 hover:underline">{lang==="ar"?"حجم آخر أوفر بنفس الكمية":"Autre format à quantité égale"} · <bdi>−{saving}%</bdi></a>}
                {targetLow!=null && process.env.PARAMIN_ALERTS!=="0" && <a href="#low-target" className="block py-3 hover:underline">{lang==="ar"?"اضبط تنبيه على أدنى سعر في 30 يوم":"Choisir le plus bas sur 30 jours comme seuil"} · <bdi>{fmt(targetLow)} {cur}</bdi></a>}
              </div>}
              {cheaper.length>0 && <a href="#alternatives" className="flex min-h-11 items-center justify-between gap-2 border-t border-line py-2 text-sm font-medium text-brand-deep hover:underline">
                <span>{lang==="ar"?"ماركات أخرى بنفس الحجم":"Autres marques, même volume"}</span>
                <bdi className="shrink-0">{lang==="ar"?"من":"Dès"} {fmt(cheaper[0].price)} {cur}</bdi>
              </a>}
      </div>}
      <section data-price-summary className="mt-6 max-w-4xl rounded-2xl bg-mist p-4 text-sm">
        <h2 className="mb-2 text-lg font-semibold">{lang==="ar"?"قدّاش سعر "+p.title+" في تونس؟":"Quel est le prix de "+p.title+" en Tunisie ?"}</h2>
        <p dir="auto">{[p.brand,t.catNames[p.category],p.size].filter(Boolean).join(" · ")}</p>
        {cheapest && <p className="mt-2">{lang==="ar"
          ? "تبدأ الأسعار من "+fmt(cheapest.price)+" د.ت لدى "+shopName(cheapest.shop)+" دون التوصيل. عدد العروض المتوفرة "+inStock.length+"."
          : "Le prix le plus bas relevé est de "+fmt(cheapest.price)+" DT chez "+shopName(cheapest.shop)+", hors livraison. "+inStock.length+(inStock.length>1?" offres en stock.":" offre en stock.")}</p>}
        {cheapest && <>
          {priciest && diff>0 && <p className="mt-2">{lang==="ar"?"أعلى سعر دون التوصيل":"Prix le plus élevé hors livraison"} · <bdi>{fmt(priciest.price)} {cur}</bdi></p>}
          {bestKnown && <p className="mt-1">{t.knownBest} · {shopName(bestKnown.shop)} · <bdi>{fmt(bestKnown.total)} {cur}</bdi></p>}
          <p className="mt-2 text-ink-soft">{lang==="ar"?"آخر تجميع للأسعار":"Catalogue du"} {today} · <Link className="underline" href={lp(lang,"/a-propos")}>{lang==="ar"?"طريقة المقارنة":"Méthode de comparaison"}</Link></p>
        </>}
      </section>
      <FeedbackBoundary fallback={null}><Feedback product={p.id} ar={lang==="ar"}/></FeedbackBoundary>
      {cheaper.length>0 && <section id="alternatives" className="mt-8 scroll-mt-32 rounded-3xl bg-mist p-4 md:p-6">
        <h2 className="text-lg font-semibold">{lang==="ar"?"أقل سعرا بنفس الحجم":"Moins cher à volume égal"}</h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">{lang==="ar"?"السعر دون التوصيل. قد تختلف التركيبة والاستعمالات.":"Prix hors livraison. Les compositions et les usages peuvent différer."}</p>
        <div className="grid gap-3 md:grid-cols-3">
          {cheaper.map(({item,price})=><Link key={item.id} prefetch={false} href={lp(lang,"/produit/"+item.slug)} className="flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-paper p-3 hover:border-brand">
            <ProductImage images={item.images} alt={item.title} className="size-16 shrink-0 object-contain"/>
            <div className="min-w-0">
              <p dir="auto" className="break-words text-sm font-medium">{item.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <bdi className="font-bold text-brand-deep">{fmt(price)} {cur}</bdi>
                <bdi className="rounded-full bg-brand-tint px-2 py-1 text-xs font-semibold text-brand-deep">−{fmt(cheapest.price-price)} {cur}</bdi>
              </div>
            </div>
          </Link>)}
        </div>
      </section>}
      <PriceHistory {...history} now={cheapest?.price ?? null} t={t} lang={lang} />
      {process.env.PARAMIN_ALERTS !== "0" && cheapest ? (
        <PriceAlertForm low={targetLow} price={cheapest.price} product={p.id} lang={lang} labels={{ title: t.alertTitle, sub: t.alertSub, email: t.alertEmail, target: t.alertTarget, btn: t.alertBtn, ok: t.alertOk, err: t.alertErr, tooMany: t.alertTooMany, fail: t.alertFail, consent: t.alertConsent }} />
      ) : null}
      {process.env.PARAMIN_ALERTS !== "0" && !cheapest ? <StockAlertForm products={[{ id: p.id, title: p.title }]} lang={lang} labels={stockLabels(t, lang)} /> : null}

      <section className="mt-10 max-w-4xl">
        <h2 className="text-lg font-semibold">{t.whereTitle(p.title)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {cheapest
            ? t.whereText({ title: p.title, n: inStock.length, min: fmt(cheapest.price), shopMin: shopName(cheapest.shop), max: fmt(priciest.price), shopMax: shopName(priciest.shop), diff: fmt(diff), pct, avg: fmt(avg), date: today })
            : unavailable}
        </p>
      </section>

      {sponsor ? (
        <div className="mt-10">
          <SponsoredBlock s={sponsor} products={await sponsorProducts(sponsor, p.category, 4, p.id)} placement="product" lang={lang} compact />
        </div>
      ) : null}

      {guidesForProduct(p).length ? (
        <nav className="mt-8 flex max-w-4xl flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-soft">{t.seeGuides} :</span>
          {guidesForProduct(p).map((g) => (
            <Link key={g.slug} href={lp(lang, `/guide/${g.slug}`)} className="rounded-full border border-brand/40 bg-brand-tint px-3 py-1 text-brand hover:border-brand">
                {t.guideH1(g[lang].name)}
              </Link>
          ))}
        </nav>
      ) : null}

      {similar.length ? (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-line pb-2 text-lg font-semibold md:text-xl">{t.similar}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {similar.map((x) => (
              <ProductCard key={x.id} p={x} t={t} lang={lang} />
            ))}
          </div>
        </section>
      ) : null}

      {cheapest ? (
        <StickyBuy watch="best-price">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs text-ink-soft">
                {bestDelivered ? (lang==="ar"?"مع التوصيل":"Livraison incluse") : (lang==="ar"?"دون التوصيل":"Hors livraison")} · {shopName(bestDelivered?.shop ?? cheapest.shop)}
              </p>
              <p className="text-lg font-semibold leading-tight text-brand num">{fmt(bestDelivered?.total ?? cheapest.price)} {cur}</p>
            </div>
            <a href={`/go/${p.id}/${bestDelivered?.shop ?? cheapest.shop}`} rel="nofollow sponsored noopener" target="_blank" className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-paper">
              {t.seeOffer} <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </StickyBuy>
      ) : null}

      <ViewBeacon id={p.id} />
      {!uncertain && <JsonLd data={ld} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", url, name: p.title, inLanguage: lang === "ar" ? "ar-TN" : "fr-TN", isPartOf: { "@type": "WebSite", name: "Paramini" } }} />
    </div>
  );
}
