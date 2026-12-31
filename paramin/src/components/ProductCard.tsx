import { displayPrice, pricePerUnit, fmt, fmtSize, getShop, usualSaving, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";
import FavButton from "./FavButton";
import ProductCardLink from "./ProductCardLink";
import { ArrowUpRight } from "lucide-react";

export default function ProductCard({ p, t, lang, priority = false, offer }: { p: Product; t: Dict; lang: Lang; priority?: boolean; offer?: { shop: string; price: number } }) {
  const atypical = !offer && p.inStockCount>=4 && p.minPrice!=null && p.medianPrice!=null && p.minPrice < p.medianPrice * 0.4;
  const u = usualSaving(p);
  const price = offer ? offer.price : displayPrice(p);
  const unit = pricePerUnit(p,price);
  const size = fmtSize(p.size);
  const best = offer ? { shop: offer.shop } : p.offers.find((o) => o.inStock);
  return (
    <div className="relative h-full">
    <ProductCardLink href={lp(lang, `/produit/${p.slug}`)} loading={lang === "ar" ? "جاري فتح المنتج…" : "Ouverture de la fiche…"} className="group flex h-full flex-col rounded-lg border border-line bg-paper transition-colors hover:border-brand/65 focus-visible:outline-2 focus-visible:outline-brand">
      <div className="relative aspect-[6/5] overflow-hidden rounded-t-lg bg-linen p-4 sm:p-6 sm:aspect-square">
        <ProductImage images={p.images.slice(0,4)} alt={p.title} lazy={!priority} priority={priority} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 motion-safe:group-hover:scale-105" />
        {!offer && u.pct >= 0.05 && u.pct <= 0.6 ? <span className="num absolute start-2 top-2 bg-sun px-1.5 py-1 text-[11px] font-semibold text-ink">−{Math.round(u.pct * 100)}%</span> : null}
        {size ? <span className="num absolute bottom-1 end-2 px-1 text-[11px] font-medium text-ink-soft">{size}</span> : null}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-3 sm:px-4 sm:pt-4">
        {p.brand ? <span className="text-xs font-medium uppercase tracking-wide text-ink-soft">{p.brand}</span> : null}
        <h3 className="mt-1 min-h-[2.75em] line-clamp-2 text-[15px] font-semibold leading-snug group-hover:text-brand" dir="auto">
          {p.title}
        </h3>
        <div className="mt-auto pt-2">
          {p.minPrice == null ? <span className="block text-[13px] font-medium text-alert">{p.offers.some(o=>o.unverified)?t.checkPrice:t.outOfStock}</span> : null}
          {best && <span className="block text-xl font-bold leading-tight text-brand-deep num">{fmt(price)} {lang === "ar" ? "د.ت" : "DT"}</span>}
          {best && unit && <span className="block text-xs text-ink-soft num">{fmt(unit.value)} {lang === "ar" ? "د.ت" : "DT"} {t.perUnit[unit.unit]}</span>}
          {best ? <span className="block truncate text-[13px] text-ink-soft">{t.atShop(getShop(best.shop)?.name ?? best.shop)}</span> : null}
          {atypical && <span className="block text-xs font-semibold text-amber-800">{t.checkPrice}</span>}
          <span className="mt-2.5 flex min-h-11 items-center justify-between gap-1 border-t border-line py-2 text-xs font-semibold text-brand-deep group-hover:underline sm:text-sm">{!offer && p.inStockCount > 1 ? t.offerCount(p.inStockCount) : t.detailsLabel}<ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden /></span>
        </div>
      </div>
    </ProductCardLink>
    <FavButton id={p.id} price={price} add={t.favAdd} remove={t.favRemove} className="absolute end-2 top-2" />
    </div>
  );
}
