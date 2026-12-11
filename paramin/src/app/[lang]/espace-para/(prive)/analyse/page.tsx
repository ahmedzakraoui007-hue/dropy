import Link from "next/link";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { breakdown, getPartner, getSubscription, hasProAccess, type BreakdownRow } from "@/lib/partner";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";

function Table({ rows, label, pt, link }: { rows: BreakdownRow[]; label: (r: BreakdownRow) => string; pt: ReturnType<typeof getPT>; link: (r: BreakdownRow) => string }) {
  const pct = (a: number, n: number) => Math.round((a * 100) / n);
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[520px] text-sm">
        <thead className="bg-mist text-xs text-ink-soft">
          <tr>
            <th className="px-3 py-2.5 text-start font-medium" />
            <th className="px-3 py-2.5 text-end font-medium">{pt.colN}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colCheapPct}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colPricyPct}</th>
            <th className="px-3 py-2.5 text-end font-medium">{pt.colAvgGap}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.key} className="hover:bg-mist/60">
              <td className="px-3 py-2">
                <Link href={link(r)} target="_blank" className="hover:text-brand hover:underline" dir="auto">
                  {label(r)}
                </Link>
              </td>
              <td className="px-3 py-2 text-end text-ink-soft num">{r.n}</td>
              <td className="px-3 py-2 text-end text-brand num">{pct(r.cheapest, r.n)} %</td>
              <td className="px-3 py-2 text-end text-deal num">{pct(r.priciest, r.n)} %</td>
              <td className={`px-3 py-2 text-end font-semibold num ${r.gapPct > 3 ? "text-deal" : r.gapPct <= 0 ? "text-brand" : ""}`}>
                {r.gapPct > 0 ? "+" : ""}
                {r.gapPct} %
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Analysis({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const { t } = getT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const brands = breakdown(shop.id, "brand").slice(0, 40);
  const cats = breakdown(shop.id, "category");
  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 text-lg font-semibold">{pt.analyseCat}</h2>
        <Table rows={cats} pt={pt} label={(r) => t.catNames[r.key] || r.key} link={(r) => lp(lang, `/categorie/${r.key}`)} />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">{pt.analyseBrand}</h2>
        <Table rows={brands} pt={pt} label={(r) => r.label} link={(r) => lp(lang, `/marque/${r.key}`)} />
      </section>
    </div>
  );
}
