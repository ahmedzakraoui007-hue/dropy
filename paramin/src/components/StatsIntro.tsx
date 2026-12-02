import Link from "next/link";
import { displayPrice, fmt, listStats } from "@/lib/catalog";
import type { Dict } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";

export default function StatsIntro({ lang, t, filter, lead }: { lang: Lang; t: Dict; filter: { category?: string; brand?: string }; lead?: string }) {
  const s = listStats(filter);
  return (
    <>
      {lead ? <p>{lead}</p> : null}
      <p className={lead ? "mt-2" : ""}>{t.statLine(s)}</p>
      {s.popular ? (
        <p className="mt-2">
          <Link href={lp(lang, `/produit/${s.popular.slug}`)} className="text-brand hover:underline">
            {t.popularLine(s.popular.title, fmt(displayPrice(s.popular)), s.popular.inStockCount)}
          </Link>
        </p>
      ) : null}
    </>
  );
}
