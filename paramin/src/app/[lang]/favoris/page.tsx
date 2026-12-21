import Routine from "@/components/Routine";
import BasketUndo from "@/components/BasketUndo";
import { currentOffers } from "@/lib/current-offers";
import BasketArea from "@/components/BasketArea";
import BasketComparison from "@/components/BasketComparison";
import GuidedBasket from "@/components/GuidedBasket";
import ImportList from "@/components/ImportList";
import { shippingOf } from "@/lib/shipping";
import SplitProgress from "@/components/SplitProgress";
import BuyBasket from "@/components/BuyBasket";
import { wooBasketShops, shopifyBasketShops } from "@/lib/basket-shops";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ShoppingBasket } from "lucide-react";
import { basketQuotes, splitBasket, splitLimit } from "@/lib/shipping";
import { getShopSettings } from "@/lib/shop-settings";
import { getShop, displayPrice, fmt, getProductById, type Product } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import BasketTools from "@/components/BasketTools";
import { abs, lp, type Lang } from "@/lib/site";
import { FAV_COOKIE, parseFavs } from "@/lib/fav";
import FavButton from "@/components/FavButton";
import ProductCard from "@/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import RefreshOnFav from "@/components/RefreshOnFav";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang);
  return { title: t.favTitle, description: t.favMeta, robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const favs = parseFavs((await cookies()).get(FAV_COOKIE)?.value);
  const items = favs.map((f) => ({ f, p: getProductById(f.id) })).filter((x): x is { f: (typeof favs)[number]; p: Product } => Boolean(x.p));
  const products = items.map(({ p, f }) => ({ ...p, quantity: f.quantity ?? 1 }));
  const settings = products.length ? await getShopSettings() : {};
  const complete = items.length === favs.length;
  const zone=(await cookies()).get("pm_area")?.value;
  const area=zone==="tunis" || zone==="other" ? zone : undefined;
  const showArea=products.some(p=>p.offers.some(o=>o.inStock && (o.shop==="parashop" || o.shop==="tunisiepara") && settings[o.shop]?.shipping_fee==null));
  const quotes = complete ? basketQuotes(products, settings, area) : [];
  const singleTotal = quotes[0]?.total ?? null;
  const split = complete ? splitBasket(products, settings, singleTotal, area) : null;
  const winner = singleTotal != null ? quotes[0] : null;
  const remaining = winner ? quotes.slice(1) : quotes;

  const cutoff = Date.now() - 72 * 3600000;
  const lineName = (line: ReturnType<typeof basketQuotes>[number]["lines"][number]) =>
    (line.quantity > 1 ? line.quantity + " × " : "") + line.title +
    (Date.parse(line.checkedAt ?? "") >= cutoff ? "" : " · " + t.checkPrice);

  const automatic = (shop: string) => wooBasketShops.has(shop) || shopifyBasketShops.has(shop);
  const buy = (q: (typeof quotes)[number]) => {
    const name = getShop(q.shop)?.name ?? q.shop;
    const guide = <GuidedBasket lang={lang} name={name} shop={q.shop} lines={q.lines.map(line=>({id:line.id,name:lineName(line)+" · "+fmt(line.price)+" "+cur,quantity:line.quantity}))}/>;
    if (automatic(q.shop)) {
      return <BuyBasket fallback={guide} shop={q.shop} name={name} ids={q.lines.map(line => line.id)} lang={lang} />;
    }
    if(q.lines.length>1 || q.shop==="mypharmacy") return guide;
    return <div className="my-3 space-y-2">
      <p className="text-sm text-ink-soft">{t.manualBasket}</p>
      {q.lines.map(line => <a key={line.id} href={"/go/" + line.id + "/" + q.shop} target="_blank" rel="nofollow sponsored noopener" className="flex min-h-11 items-center rounded-xl bg-brand px-4 py-2 font-semibold text-white">
        <span>{line.quantity} × {line.quantity > 1 ? lineName(line).replace(/^\d+ × /, "") : lineName(line)} · {fmt(line.price)} {cur} · {t.openProduct}</span>
      </a>)}
    </div>;
  };
  const rule = winner && shippingOf(winner.shop, settings[winner.shop]);
  const threshold = rule?.freeFrom ? rule.freeFrom + (rule.strict ? 0.001 : 0) : null;
  const gap = winner && winner.ship && threshold ? Math.round((threshold-winner.subtotal)*1000)/1000 : 0;
  const alternatives = remaining.map(q => (
    <details key={q.shop} className="mt-3 rounded-xl bg-mist p-3">
      <summary className="cursor-pointer">
        <strong>{getShop(q.shop)?.name ?? q.shop}</strong>
        <span className="ms-2 font-semibold text-brand-deep">{q.total == null ? t.unknownFee : t.shipTotal(fmt(q.total))}</span>
        <span className="mt-1 block text-sm">{t.subtotal} · {fmt(q.subtotal)} {cur} · {t.shippingCost} {q.ship == null ? "?" : fmt(q.ship) + " " + cur}</span>
      </summary>
      {buy(q)}{automatic(q.shop) && q.lines.map(line => <a key={line.id} className="block py-3 underline" href={"/go/" + line.id + "/" + q.shop} target="_blank" rel="nofollow sponsored noopener">{lineName(line)} · {fmt(line.price)} {cur}</a>)}
    </details>
  ));

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <RefreshOnFav />
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.favTitle, path: "/favoris" }]} />
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-tint text-brand">
          <ShoppingBasket className="h-5 w-5 stroke-[2.5]" aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{t.shortBasket}{products.length>0 && <span className="ms-2 text-lg text-brand">{products.reduce((n,p)=>n+p.quantity,0)}</span>}</h1>
          <p className="text-sm text-ink-soft">{t.favSub}</p>
        </div>
      </div>

      <BasketUndo ar={lang==="ar"}/>
      {favs.length > 0 && <section className="mt-4 rounded-3xl border border-line bg-gradient-to-b from-brand-tint via-paper to-paper p-4">
        <h2 className="text-xl font-bold tracking-tight">{lang==="ar"?"قدّاش تكلّف سلّتك بالتوصيل؟":"Combien coûte votre panier livré ?"}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t.basketNote}</p>
        {showArea && <BasketArea area={area} ar={lang==="ar"}/>}
        {favs.filter(f => !getProductById(f.id)).map(f => (
          <div key={f.id} className="mt-3 flex flex-wrap items-center gap-2">
            <span>{t.missingFavorite} ({f.id})</span>
            <FavButton id={f.id} price={f.price} add={t.favTitle} remove={t.removeMissing} full />
          </div>
        ))}
        {complete && items.length > 0 && !split && !quotes.length && <p className="mt-3">{t.missingBasket}</p>}
        {products.length > splitLimit && <p className="mt-2 text-sm">{t.splitLimit(splitLimit)}</p>}
        {split && (
          <article className="mt-4 rounded-2xl bg-brand-tint p-4">
            <h3 className="font-semibold text-brand-deep">{t.splitTitle} · {fmt(split.total)} {cur}</h3>
            {singleTotal != null && <p className="text-sm">{t.splitSaving} · {fmt(singleTotal - split.total)} {cur}</p>}
            {split.parcels.filter(p => !automatic(p.shop)).map(p => <p key={p.shop} className="text-sm">{p.lines.length} {t.splitManual} {getShop(p.shop)?.name ?? p.shop}</p>)}
            {winner && <a href="#single-basket" className="my-3 block rounded-xl border border-line bg-paper p-3 font-semibold">{t.singleBasket} · {fmt(winner.total)} {cur} · {getShop(winner.shop)?.name} <span className="block text-sm font-normal">{automatic(winner.shop) ? t.autoMode : t.manualBasket}</span></a>}
            <SplitProgress basket={JSON.stringify(split.parcels.map(p => [p.shop, p.lines.map(l => [l.id, l.quantity])]))} shops={split.parcels.map(p => ({id:p.shop, name:getShop(p.shop)?.name ?? p.shop}))} labels={t.splitProgress} />
            {split.parcels.map(parcel => (
              <section id={"parcel-" + parcel.shop} data-split-shop={parcel.shop} key={parcel.shop} className="mt-3 rounded-xl bg-paper p-3">
                <strong>{getShop(parcel.shop)?.name ?? parcel.shop} · {fmt(parcel.total)} {cur}</strong>
                <p className="text-sm">{t.shippingCost} · {fmt(parcel.ship)} {cur}</p>
                {buy(parcel)}
                {automatic(parcel.shop) && parcel.lines.map(line => <a key={line.id} className="block py-2 underline" href={"/go/" + line.id + "/" + parcel.shop} target="_blank" rel="nofollow sponsored noopener">{lineName(line)} · {fmt(line.price)} {cur}</a>)}
              </section>
            ))}
          </article>
        )}
        {winner && (
          <article id="single-basket" className="mt-4 rounded-2xl bg-brand-tint p-4 sm:p-6">
            <h3 className="font-medium text-brand-deep">{split ? t.singleBasket : t.knownBest} · {getShop(winner.shop)?.name ?? winner.shop}</h3>
            <p className="mt-1 text-3xl font-bold text-brand-deep"><bdi>{fmt(winner.total)} {cur}</bdi></p>
            <p className="mt-1 text-sm">{t.subtotal} <bdi>{fmt(winner.subtotal)} {cur}</bdi> + {t.shippingCost} <bdi>{fmt(winner.ship)} {cur}</bdi></p>
            {gap > 0 && gap <= Math.min(20,winner.subtotal*0.25) && <p className="mt-2 text-sm font-medium">{lang==="ar" ? "باقي للتوصيل المجاني" : "Montant restant pour la livraison offerte"} · {fmt(gap)} {cur}</p>}
            {buy(winner)}
            <ul className="mt-4 divide-y divide-line rounded-xl bg-paper px-4">
              {automatic(winner.shop) && winner.lines.map(line => (
                <li key={line.id}>
                  <a href={"/go/" + line.id + "/" + winner.shop} target="_blank" rel="nofollow sponsored noopener" className="flex items-center justify-between gap-3 py-4 hover:text-brand">
                    <span dir="auto" className="underline underline-offset-4">{lineName(line)}</span>
                    <bdi className="shrink-0 font-semibold">{fmt(line.price)} {cur}</bdi>
                  </a>
                </li>
              ))}
            </ul>
          </article>
        )}
        {remaining.length > 0 && (winner || split) ? (
          <details className="mt-4">
            <summary className="cursor-pointer py-3 font-semibold text-brand">{t.otherStores} ({remaining.length})</summary>
            {alternatives}
          </details>
        ) : alternatives}
        {complete && <Routine lang={lang} area={area} save/>}
        <BasketComparison products={products} settings={settings} lang={lang} area={area}/>
        {products.length > 0 && <BasketTools labels={t.basketTools} items={products.map(p => ({
          id: p.id, title: p.title, quantity: p.quantity, url: abs(lang, "/produit/" + p.slug),
        }))} />}
      </section>}
      <Link href={lp(lang, "/recherche")} className="mt-4 inline-flex rounded-xl bg-brand-tint px-5 py-3 font-semibold text-brand-deep">{t.moreProducts}</Link>
      <ImportList lang={lang} />

      {items.length ? (
        <>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map(({ f, p }) => {
              const now = displayPrice(p);
              const delta = f.price != null && now != null ? now - f.price : 0;
              return (
                <li key={p.id} className="flex flex-col gap-1.5">
                  <ProductCard p={p} t={t} lang={lang} />
                  {process.env.PARAMIN_ALERTS !== "0" && currentOffers(p, settings).length > 0 && (
                    <Link prefetch={false} href={lp(lang, "/produit/" + p.slug) + "#price-alert"}
                      className="flex min-h-11 items-center justify-center rounded-xl bg-brand-tint px-2 text-center text-sm font-semibold text-brand-deep">
                      {lang === "ar" ? "تنبيه بانخفاض السعر" : "Alerte de prix"}
                    </Link>
                  )}
                  {Math.abs(delta) >= 0.5 ? <p className={`rounded-lg px-2 py-1 text-center text-xs font-semibold num ${delta < 0 ? "bg-brand-tint text-brand-deep" : "bg-deal-tint text-deal"}`}>{delta < 0 ? t.favDown(fmt(-delta)) : t.favUp(fmt(delta))}</p> : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-line p-8 text-center">
          <ShoppingBasket className="mx-auto h-10 w-10 text-brand" aria-hidden />
          <p className="mx-auto mt-3 max-w-md text-ink-soft">{t.favEmpty}</p>
          <Link href={lp(lang, "/")} className="mt-5 inline-flex rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-deep">
            {t.favEmptyCta}
          </Link>
        </div>
      )}
    </div>
  );
}
