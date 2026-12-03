import Link from "next/link";
import { displayPrice, fmt, savings, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "./ProductImage";

export default function ProductCard({ p, t, lang, priority = false }: { p: Product; t: Dict; lang: Lang; priority?: boolean }) {
  const s = savings(p);
  const price = displayPrice(p);
  return (
    <Link href={lp(lang, `/produit/${p.slug}`)} className="group flex flex-col rounded-lg border border-line bg-paper p-3 transition hover:border-ink-soft/50 hover:shadow-md">
      <div className="relative aspect-square">
        <ProductImage images={p.images} alt={p.title} lazy={!priority} className="h-full w-full object-contain" />
        {s >= 0.05 ? <span className="absolute start-0 top-0 rounded bg-deal px-1.5 py-0.5 text-xs font-semibold text-paper num">−{Math.round(s * 100)}%</span> : null}
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        {p.brand ? <span className="text-xs uppercase text-ink-soft">{p.brand}</span> : null}
        <h3 className="mt-0.5 line-clamp-2 text-sm leading-snug group-hover:text-brand" dir="auto">{p.title}</h3>
        <div className="mt-auto pt-2.5">
          {p.minPrice == null ? <span className="block text-xs text-alert">{t.outOfStock}</span> : <span className="block text-xs text-ink-soft">{t.fromPrice}</span>}
          <span className="text-lg font-semibold leading-tight num">{fmt(price)} DT</span>
          <span className="mt-0.5 block text-xs text-ink-soft">{p.inStockCount ? t.comparedIn(p.inStockCount) : t.outOfStock}</span>
        </div>
      </div>
    </Link>
  );
}
