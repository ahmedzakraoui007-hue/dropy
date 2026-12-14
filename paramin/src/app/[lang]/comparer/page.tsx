import CompareOffers from "@/components/CompareOffers";
import { delivered, shippingOf } from "@/lib/shipping";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import Link from "next/link";
import { lp } from "@/lib/site";
import { getShop } from "@/lib/catalog";
import { getShopSettings } from "@/lib/shop-settings";
import { currentOffers } from "@/lib/current-offers";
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
  const items = products.map(({ p, offers }) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    images: p.images.slice(0, 3),
    offers: offers.map((o) => ({
      shop: o.shop,
      name: getShop(o.shop)?.name ?? o.shop,
      price: o.price,
      total: delivered(o.price, shippingOf(o.shop, settings[o.shop])).total,
    })),
  }));
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-28">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink md:text-3xl">
          {ar ? "قارن الأسعار" : "Comparer les prix"}
        </h1>
        <Link
          href={lp(lang, "/baisses-de-prix")}
          className="py-2 text-sm font-semibold text-brand underline underline-offset-4"
        >
          {ar ? "تخفيضات" : "Baisses de prix"}
        </Link>
      </div>
      <BasketReturn lang={lang} floating />
      {items.length ? (
        <CompareOffers
          items={items}
          lang={lang}
          add={t.favAdd}
          remove={t.favRemove}
        />
      ) : (
        <Link
          href={lp(lang, "/")}
          className="block rounded-xl bg-brand-tint p-4"
        >
          {ar ? "تصفّح المنتجات" : "Explorer le catalogue"}
        </Link>
      )}
      <RecentlyViewed lang={lang} />
    </div>
  );
}
