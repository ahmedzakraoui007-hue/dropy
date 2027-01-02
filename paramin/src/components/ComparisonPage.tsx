import { framed } from "@/lib/photo-frame";
import { campaigns } from "@/lib/campaign";
import CompareOffers from "@/components/CompareOffers";
import { delivered, shippingOf } from "@/lib/shipping";
import BasketReturn from "@/components/BasketReturn";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import Link from "next/link";
import { lp } from "@/lib/site";
import { getShop } from "@/lib/catalog";
import { getShopSettings } from "@/lib/shop-settings";
import { assess } from "@/lib/quality";
import { demandProducts, popularIn } from "@/lib/catalog";
import { DEMAND } from "@/content/demand";
import { getT } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

export default async function ComparisonPage({
  lang,
  category,
}: {
  lang: Lang;
  category?: string;
}) {
  const { t } = getT(lang);
  const ar = lang === "ar";
  const settings = await getShopSettings();
  const products = (
    category ? popularIn(category, 36) : demandProducts(DEMAND, 24)
  )
    .map((p) => ({ p, ...assess(p, settings) }))
    .filter((x) => x.offers.length >= 2 && !x.unusual && !x.conflict)
    .slice(0, 12);
  const items = products.map(({ p, offers }) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    images: framed(p).slice(0, 3),
    offers: offers.map((o) => ({
      shop: o.shop,
      name: getShop(o.shop)?.name ?? o.shop,
      price: o.price,
      checked: o.checkedAt?.slice(0, 10).split("-").reverse().join("/"),
      total: delivered(o.price, shippingOf(o.shop, settings[o.shop])).total,
    })),
  }));
  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 pb-28">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">
          {category
            ? t.catNames[category]
            : ar
              ? "قارن الأسعار"
              : "Comparer les prix"}
        </h1>
        <Link
          href={lp(
            lang,
            category ? "/categorie/" + category : "/baisses-de-prix",
          )}
          className="py-2 text-sm font-semibold text-brand underline underline-offset-4"
        >
          {category
            ? ar
              ? "الكل"
              : "Tout voir"
            : ar
              ? "تخفيضات"
              : "Baisses de prix"}
        </Link>
      </div>
      {!category && (
        <nav className="scrollbar-none mb-4 flex gap-2 overflow-x-auto pb-1 text-sm font-semibold">
          {campaigns.map(id => <Link key={id} prefetch={false} href={lp(lang, "/comparer/" + id)} className="shrink-0 rounded-md border-2 border-line bg-paper px-4 py-2.5 hover:border-ink">{t.catNames[id]}</Link>)}
        </nav>
      )}
      <BasketReturn lang={lang} floating />
      {items.length ? (
        <CompareOffers
          key={category || "all"}
          category={category}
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
      {category && (
        <Link
          href={lp(lang, "/categorie/" + category)}
          className="mt-6 flex min-h-12 items-center justify-center rounded-2xl bg-brand-tint px-4 text-center font-semibold text-brand-deep"
        >
          {ar ? "كل المنتجات · " : "Tous les produits · "}
          {t.catNames[category]} →
        </Link>
      )}
      <RecentlyViewed lang={lang} />
    </div>
  );
}
