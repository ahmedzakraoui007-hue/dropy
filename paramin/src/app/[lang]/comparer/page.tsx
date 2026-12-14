import FavButton from "@/components/FavButton";
import { delivered, shippingOf } from "@/lib/shipping";
import SearchBox from "@/components/SearchBox";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import ProductImage from "@/components/ProductImage";
import Link from "next/link";
import { lp } from "@/lib/site";
import { fmt, getShop } from "@/lib/catalog";
import { getShopSettings } from "@/lib/shop-settings";
import { currentOffers } from "@/lib/current-offers";
import { searchLabels } from "@/components/labels";
import { demandProducts } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { getT } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

export const revalidate = 3600;
export const metadata = { robots: { index: false, follow: true } };

export default async function Compare({
  params,
}: {
  params: Promise<{ lang: Lang }>;
}) {
  const { lang } = await params;
  const { t } = getT(lang);
  const ar = lang === "ar";
  const settings = await getShopSettings();
  const products = demandProducts(DEMAND, 24)
    .map((p) => ({ p, offers: currentOffers(p, settings) }))
    .filter((x) => x.offers.length >= 2)
    .slice(0, 12);
  return (
    <div className="mx-auto max-w-5xl px-4 py-5">
      <section className="rounded-3xl bg-brand-tint p-4 sm:p-8">
        <h1 className="mb-4 text-2xl font-bold tracking-tight text-brand-deep md:text-4xl">
          {ar
            ? "قارن الأسعار واختار منين تشري"
            : "Comparez les prix avant d’acheter"}
        </h1>
        <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
      </section>
      <BasketReturn lang={lang} />
      <div className="mb-3 mt-5 flex items-center justify-between gap-2">
        <h2 className="font-semibold">
          {ar ? "أقل الأسعار قبل التوصيل" : "Meilleurs prix hors livraison"}
        </h2>
        <Link
          href={lp(lang, "/baisses-de-prix")}
          className="py-2 text-sm font-semibold text-brand underline"
        >
          {ar ? "تخفيضات" : "Baisses de prix"}
        </Link>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {products.map(({ p, offers }, i) => {
          const best = offers[0];
          const shop = getShop(best.shop)?.name ?? best.shop;
          const { total } = delivered(
            best.price,
            shippingOf(best.shop, settings[best.shop]),
          );
          const href = lp(lang, "/produit/" + p.slug);
          return (
            <li
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-3 shadow-sm"
            >
              <div className="flex items-start gap-1">
                <Link
                  prefetch={false}
                  href={href}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <div className="size-20 shrink-0 rounded-xl bg-white p-1">
                    <ProductImage
                      images={p.images}
                      alt=""
                      lazy={i >= 2}
                      className="size-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3
                      dir="auto"
                      className="line-clamp-2 text-sm font-semibold"
                    >
                      {p.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2">
                      <strong className="text-lg text-brand-deep">
                        <bdi>
                          {fmt(best.price)} {ar ? "د.ت" : "DT"}
                        </bdi>
                      </strong>
                      <span className="text-xs text-ink-soft">{shop}</span>
                    </div>
                    {total != null && (
                      <span className="block text-xs text-ink-soft">
                        {t.shipTotal(fmt(total))}
                      </span>
                    )}
                  </div>
                </Link>
                <FavButton
                  className="shrink-0"
                  id={p.id}
                  price={best.price}
                  add={t.favAdd}
                  remove={t.favRemove}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 items-center gap-2 text-center text-sm font-semibold">
                <Link
                  prefetch={false}
                  href={href}
                  className="rounded-xl bg-brand-tint py-3 text-brand-deep"
                >
                  {t.offerCount(offers.length)}
                </Link>
                <a
                  href={"/go/" + p.id + "/" + best.shop}
                  target="_blank"
                  rel="nofollow sponsored noopener"
                  aria-label={
                    (ar ? "شوف العرض في " : "Voir l’offre chez ") +
                    shop +
                    " · " +
                    p.title
                  }
                  className="rounded-xl bg-brand py-3 text-white hover:bg-brand-deep"
                >
                  {ar ? "شوف العرض" : "Voir l’offre"} ↗
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <RecentlyViewed lang={lang} />
    </div>
  );
}
