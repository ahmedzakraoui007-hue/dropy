import type { Lang } from "@/lib/site";

const at = (price: number, min: number, max: number) => max > min ? ((price - min) / (max - min)) * 100 : 0;

const dt = (n: number) => n.toFixed(3).replace(".", ",");

export function MiniScale({ prices }: { prices: number[] }) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (prices.length < 2 || max - min < 0.05) return null;
  const marks = [...new Set(prices.map((p) => Math.round(at(p, min, max) / 4) * 4))].filter((x) => x > 0);
  return (
    <span aria-hidden className="relative mt-2 block h-2.5 border-b border-ink/25">
      {marks.map((x) => <i key={x} className="absolute bottom-0 h-1.5 w-px bg-ink/40" style={{ insetInlineStart: `min(${x}%, calc(100% - 1px))` }} />)}
      <i className="absolute bottom-0 start-0 h-2.5 w-[5px] bg-brand" />
    </span>
  );
}

export default function PriceScale({ offers, shop, lang, label, tag = true }: { offers: { shop: string; price: number }[]; shop: string; lang: Lang; label: string; tag?: boolean }) {
  if (offers.length < 2) return null;
  const cur = lang === "ar" ? "د.ت" : "DT";
  const prices = offers.map((o) => o.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (max - min < 0.05) return null;
  return (
    <figure className="m-0" role="img" aria-label={label}>
      {tag && <span className="price-tag">
          <bdi className="num block text-lg font-extrabold leading-none">{dt(min)} {cur}</bdi>
          <span className="mt-1 block max-w-[11rem] truncate text-xs font-medium">{shop}</span>
      </span>}
      <div className="relative mt-3 h-9 border-b-2 border-ink">
        {offers.map((o, i) => (
          <i
            key={o.shop}
            className={`scale-mark absolute bottom-0 ${o.price === min ? "h-9 w-1 bg-brand" : "h-5 w-0.5 bg-ink/45"}`}
            style={{ insetInlineStart: `min(${at(o.price, min, max).toFixed(1)}%, calc(100% - 2px))`, animationDelay: `${Math.min(i, 30) * 14}ms` }}
          />
        ))}
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-3 text-sm text-ink-soft">
        <span>{lang === "ar" ? "الأرخص" : "Le moins cher"}{!tag && <> <bdi className="num font-semibold text-ink">{dt(min)} {cur}</bdi></>}</span>
        <span className="text-end">{lang === "ar" ? "الأغلى" : "Le plus cher"} <bdi className="num font-semibold text-ink">{dt(max)} {cur}</bdi></span>
      </figcaption>
    </figure>
  );
}
