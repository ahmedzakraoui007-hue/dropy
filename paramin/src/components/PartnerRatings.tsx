import ratings from "@/content/partner-ratings.json";
import { getShop, type Product } from "@/lib/catalog";
import { fmtDate } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

type RecordRow = { source:string; shop:string; ean:string; average:number; count:number; date:string };

export default function PartnerRatings({p,lang}:{p:Product;lang:Lang}) {
  const entries = (ratings as Record<string,RecordRow[]>)[p.id] ?? [];
  return entries.map(r => {
    const shop = getShop(r.shop);
    const offer = p.offers.find(o => o.shop === r.shop);
    if (!shop || !offer || r.source!==offer.url || p.ean !== r.ean || !offer.url.startsWith("https://")) return null;
    return <p key={r.shop} className="mt-2 text-sm text-ink-soft">
      <bdi className="font-bold text-brand-deep">★ {r.average.toFixed(1)} / 5</bdi>
      {" · "}{r.count} {lang === "ar" ? "تقييمات على" : "avis sur"}{" "}
      <a className="underline" target="_blank" rel="nofollow noopener noreferrer" href={offer.url}>{shop.name}</a>
      {" · "}{fmtDate(r.date,lang)}
    </p>;
  });
}
