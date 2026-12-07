import Link from "next/link";
import { displayPrice, fmt, getShop, savings, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";

export default function ProductCard({ p, t, lang, priority = false, offer }: { p: Product; t: Dict; lang: Lang; priority?: boolean; offer?: { shop: string; price: number } }) {
  const s = savings(p);
  const price = offer ? offer.price : displayPrice(p);
  const gap = p.maxPrice != null && p.minPrice != null ? p.maxPrice - p.minPrice : 0;
  const best = offer ? { shop: offer.shop } : p.offers.find((o) => o.inStock);
  return (
    <Link href={lp(lang, `/produit/${p.slug}`)} className="group flex flex-col rounded-xl border border-line bg-paper p-3 transition hover:border-brand/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand">
      <div className="relative aspect-square rounded-lg bg-white p-1">
        <ProductImage images={p.images} alt={p.title} lazy={!priority} className="h-full w-full object-contain" />
        {s >= 0.05 ? <span className="absolute start-1 top-1 rounded-md bg-deal px-1.5 py-0.5 text-[13px] font-semibold text-white num">−{Math.round(s * 100)}%</span> : null}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {p.brand ? <span className="text-xs font-medium uppercase tracking-wide text-ink-soft">{p.brand}</span> : null}
        <h3 className="mt-0.5 line-clamp-2 text-[15px] font-medium leading-snug group-hover:text-brand" dir="auto">
          {p.title}
        </h3>
        <div className="mt-auto pt-3">
          {p.minPrice == null ? <span className="block text-[13px] font-medium text-alert">{t.outOfStock}</span> : <span className="block text-[13px] text-ink-soft">{t.fromPrice}</span>}
          <span className="text-xl font-bold leading-tight num">{fmt(price)} DT</span>
          {best ? <span className="block text-[13px] text-ink-soft">{t.atShop(getShop(best.shop)?.name ?? best.shop)}</span> : null}
          {gap >= 1 && !offer ? <span className="mt-1 block text-[13px] font-semibold text-deal">{t.saveUpTo(fmt(gap))}</span> : null}
          <span className="mt-2.5 block rounded-lg border border-brand/30 bg-brand-tint py-1.5 text-center text-sm font-medium text-brand group-hover:bg-brand group-hover:text-white">{t.seeOffer}</span>
        </div>
      </div>
    </Link>
  );
}
