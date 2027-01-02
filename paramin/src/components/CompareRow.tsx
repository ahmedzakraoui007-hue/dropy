import { framed } from "@/lib/photo-frame";
import { displayPrice, fmt, fmtSize, getShop, pricePerUnit, type Product } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import FavButton from "./FavButton";
import ProductCardLink from "./ProductCardLink";
import ProductImage from "./ProductImage";

const COLS = "md:grid-cols-[7.5rem_minmax(0,1.35fr)_repeat(2,minmax(7.25rem,1fr))_8.25rem] xl:grid-cols-[7.5rem_minmax(0,1.9fr)_repeat(3,minmax(0,1fr))_8.25rem]";

export function CompareHead({ t }: { t: Dict }) {
  return (
    <div aria-hidden className={`hidden gap-x-4 border-b border-line pb-2 pe-14 text-[13px] text-ink-soft md:grid ${COLS}`}>
      <span className="col-span-2">{t.rowProduct}</span>
      <span className="ps-3">{t.rowBest}</span>
      <span>{t.rowSecond}</span>
      <span className="hidden xl:block">{t.rowThird}</span>
    </div>
  );
}

export default function CompareRow({ p, t, lang, priority = false, offer }: { p: Product; t: Dict; lang: Lang; priority?: boolean; offer?: { shop: string; price: number } }) {
  const cur = lang === "ar" ? "د.ت" : "DT";
  const offers = offer ? [offer] : p.offers.filter((o) => o.inStock).slice(0, 3);
  const best = offers[0];
  const price = offer ? offer.price : displayPrice(p);
  const unit = best ? pricePerUnit(p, best.price) : null;
  const doubtful = !offer && p.inStockCount >= 4 && p.minPrice != null && p.medianPrice != null && p.minPrice < p.medianPrice * 0.4;
  const name = (id: string) => getShop(id)?.name ?? id;
  const many = !offer && p.inStockCount > 1;
  return (
    <div className="relative border-b border-line">
      <ProductCardLink href={lp(lang, `/produit/${p.slug}`)} loading={lang === "ar" ? "جاري فتح المنتج…" : "Ouverture de la fiche…"}
        className={`group grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 py-3.5 hover:bg-mist md:gap-x-4 md:py-3 md:pe-14 ${COLS}`}>
        <span className="row-span-4 size-[6.5rem] self-start overflow-hidden md:row-span-1 md:size-[7.5rem] md:self-center">
          <ProductImage images={framed(p).slice(0, 4)} alt={p.title} lazy={!priority} priority={priority} className="size-full object-contain mix-blend-multiply" />
        </span>
        <span className="min-w-0 pe-12 md:pe-0">
          {p.brand ? <span className="block text-[13px] leading-snug text-ink-soft"><bdi>{p.brand}</bdi></span> : null}
          <h3 className="line-clamp-2 text-[15px] font-semibold rtl:text-right leading-snug group-hover:text-brand md:text-base" dir="auto">{p.title}</h3>
          <span className="mt-0.5 block text-[13px] text-ink-soft">
            {p.size ? <bdi className="num">{fmtSize(p.size)}</bdi> : null}
            {p.size && unit ? " · " : null}
            {unit ? <><bdi className="num">{fmt(unit.value)} {cur}</bdi> {t.perUnit[unit.unit]}</> : null}
          </span>
        </span>
        {best ? offers.map((o, i) => (
          <span key={o.shop} className={i === 0
            ? "col-start-2 flex min-w-0 items-center justify-between gap-3 rounded-lg bg-brand-tint px-3 py-1.5 md:col-start-auto md:block md:px-2 md:py-2 lg:px-3"
            : i === 1 ? "col-start-2 flex min-w-0 items-center justify-between gap-3 px-3 md:col-start-auto md:block md:px-0" : "hidden min-w-0 xl:block"}>
            <bdi className={`num order-2 block whitespace-nowrap rtl:text-right ${i === 0 ? "text-lg md:text-base lg:text-lg font-extrabold leading-tight tracking-tight text-brand-deep" : "text-base font-semibold leading-tight"}`}>{fmt(o.price)} {cur}</bdi>
            <span className="block min-w-0 truncate text-[13px] text-ink-soft">{name(o.shop)}</span>
          </span>
        )) : (
          <span className="col-start-2 text-sm font-semibold text-alert md:col-start-auto">{p.offers.some((o) => o.unverified) ? t.checkPrice : t.outOfStock}</span>
        )}
        {doubtful ? <span className="col-start-2 text-[13px] font-semibold text-amber-800 md:col-span-full md:col-start-2">{t.checkPrice}</span> : null}
        <span className={`hidden min-h-11 items-center justify-center rounded-lg px-2 text-center text-[15px] font-bold md:col-start-5 md:row-start-1 md:flex xl:col-start-6 ${many ? "bg-ink text-paper group-hover:bg-brand" : "border border-line group-hover:border-brand"}`}>
          {many ? t.seePrices(p.inStockCount) : t.detailsLabel}
        </span>
        {many ? <span className="col-start-2 px-3 text-[13px] font-semibold text-brand md:hidden">{t.seePrices(p.inStockCount)}</span> : null}
      </ProductCardLink>
      <FavButton id={p.id} price={price} add={t.favAdd} remove={t.favRemove} className="absolute end-0 top-2.5 !shadow-none md:top-1/2 md:-translate-y-1/2" />
    </div>
  );
}
