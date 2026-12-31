import { displayPrice, pricePerUnit, fmt, fmtSize, getShop, usualSaving, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";
import FavButton from "./FavButton";
import ProductCardLink from "./ProductCardLink";
import { MiniScale } from "./PriceScale";

export default function ProductCard({ p, t, lang, priority = false, offer }: { p: Product; t: Dict; lang: Lang; priority?: boolean; offer?: { shop: string; price: number } }) {
  const atypical = !offer && p.inStockCount>=4 && p.minPrice!=null && p.medianPrice!=null && p.minPrice < p.medianPrice * 0.4;
  const u = usualSaving(p);
  const price = offer ? offer.price : displayPrice(p);
  const unit = pricePerUnit(p,price);
  const size = fmtSize(p.size);
  const best = offer ? { shop: offer.shop } : p.offers.find((o) => o.inStock);
  return (
    <div className="relative h-full">
    <ProductCardLink href={lp(lang, `/produit/${p.slug}`)} loading={lang === "ar" ? "جاري فتح المنتج…" : "Ouverture de la fiche…"} className="group flex h-full flex-col bg-paper focus-visible:outline-2 focus-visible:outline-brand">
      <div className="relative aspect-[6/5] overflow-hidden border-b-[3px] border-ink bg-paper p-3 transition-colors group-hover:border-brand sm:p-5 sm:aspect-square">
        <ProductImage images={p.images.slice(0,4)} alt={p.title} lazy={!priority} priority={priority} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 motion-safe:group-hover:scale-105" />
        {!offer && u.pct >= 0.05 && u.pct <= 0.6 ? <span className="absolute start-0 top-2 bg-sun px-2 py-1 text-xs font-bold text-ink"><bdi className="num">−{Math.round(u.pct * 100)}%</bdi></span> : null}
        {size ? <span className="absolute bottom-1 end-0 px-1 text-xs text-ink-soft"><bdi className="num">{size}</bdi></span> : null}
      </div>
      <div className="flex flex-1 flex-col pt-3">
        {p.brand ? <span className="text-[13px] text-ink-soft">{p.brand}</span> : null}
        <h3 className="mt-1 min-h-[2.75em] line-clamp-2 text-[15px] font-medium leading-snug group-hover:text-brand" dir="auto">
          {p.title}
        </h3>
        <div className="mt-auto pt-2">
          {p.minPrice == null ? <span className="block text-[13px] font-medium text-alert">{p.offers.some(o=>o.unverified)?t.checkPrice:t.outOfStock}</span> : null}
          {best && <span className="block text-[1.35rem] font-extrabold leading-tight tracking-tight text-ink num">{fmt(price)} {lang === "ar" ? "د.ت" : "DT"}</span>}
          {best && unit && <span className="block text-xs text-ink-soft num">{fmt(unit.value)} {lang === "ar" ? "د.ت" : "DT"} {t.perUnit[unit.unit]}</span>}
          {best ? <span className="block truncate text-[13px] text-ink-soft">{t.atShop(getShop(best.shop)?.name ?? best.shop)}</span> : null}
          {!offer && !atypical && p.inStockCount > 1 && <MiniScale prices={p.offers.filter((o) => o.inStock).map((o) => o.price)} />}
          {atypical && <span className="block text-xs font-semibold text-amber-800">{t.checkPrice}</span>}
          <span className="flex min-h-11 items-center py-2 text-[13px] font-semibold text-brand underline-offset-4 group-hover:underline sm:text-sm">{!offer && p.inStockCount > 1 ? t.offerCount(p.inStockCount) : t.detailsLabel}</span>
        </div>
      </div>
    </ProductCardLink>
    <FavButton id={p.id} price={price} add={t.favAdd} remove={t.favRemove} className="absolute end-2 top-2" />
    </div>
  );
}
