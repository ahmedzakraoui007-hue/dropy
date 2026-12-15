import Link from "next/link";
import { displayPrice, pricePerUnit, fmt, fmtSize, getShop, usualSaving, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";
import FavButton from "./FavButton";

export default function ProductCard({ p, t, lang, priority = false, offer }: { p: Product; t: Dict; lang: Lang; priority?: boolean; offer?: { shop: string; price: number } }) {
  const atypical = !offer && p.inStockCount>=4 && p.minPrice!=null && p.medianPrice!=null && p.minPrice < p.medianPrice * 0.4;
  const u = usualSaving(p);
  const price = offer ? offer.price : displayPrice(p);
  const unit = pricePerUnit(p,price);
  const size = fmtSize(p.size);
  const best = offer ? { shop: offer.shop } : p.offers.find((o) => o.inStock);
  return (
    <div className="relative h-full">
    <Link prefetch={false} href={lp(lang, `/produit/${p.slug}`)} className="group flex h-full flex-col rounded-2xl border border-line bg-paper p-3 shadow-sm transition hover:border-brand/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand">
      <div className="relative aspect-square rounded-lg bg-white p-1">
        <ProductImage images={p.images} alt={p.title} lazy={!priority} priority={priority} className="h-full w-full object-contain" />
        {!offer && u.pct >= 0.05 && u.pct <= 0.6 ? <span className="absolute start-1 top-1 rounded-md bg-deal px-1.5 py-0.5 text-[13px] font-semibold text-white num">−{Math.round(u.pct * 100)}%</span> : null}
        {size ? <span className="absolute bottom-1 end-1 rounded-md bg-ink/80 px-1.5 py-0.5 text-xs font-semibold text-white num">{size}</span> : null}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {p.brand ? <span className="text-xs font-medium uppercase tracking-wide text-ink-soft">{p.brand}</span> : null}
        <h3 className="mt-0.5 line-clamp-2 text-[15px] font-medium leading-snug group-hover:text-brand" dir="auto">
          {p.title}
        </h3>
        <div className="mt-auto pt-3">
          {p.minPrice == null ? <span className="block text-[13px] font-medium text-alert">{t.outOfStock}</span> : null}
          {best && <span className="block text-xl font-bold leading-tight text-brand-deep num">{fmt(price)} {lang === "ar" ? "د.ت" : "DT"}</span>}
          {best && unit && <span className="block text-xs text-ink-soft num">{fmt(unit.value)} {lang === "ar" ? "د.ت" : "DT"} {t.perUnit[unit.unit]}</span>}
          {best ? <span className="block truncate text-[13px] text-ink-soft">{t.atShop(getShop(best.shop)?.name ?? best.shop)}</span> : null}
          {atypical && <span className="block text-xs font-semibold text-amber-800">{t.checkPrice}</span>}
          {!atypical && !offer && u.dt >= 1 && u.pct <= 0.6 ? <span className="mt-0.5 block text-[13px] text-deal">{t.saveUpTo(fmt(u.dt))}</span> : null}
          <span className="mt-2.5 block rounded-lg border border-brand/30 bg-brand-tint px-1 py-3 text-center text-sm font-medium text-brand group-hover:bg-brand group-hover:text-white">{!offer && p.inStockCount > 1 ? t.offerCount(p.inStockCount) : t.detailsLabel}</span>
        </div>
      </div>
    </Link>
    <FavButton id={p.id} price={price} add={t.favAdd} remove={t.favRemove} className="absolute end-2 top-2" />
    </div>
  );
}
