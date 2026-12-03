import Link from "next/link";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, visibility } from "@/lib/partner";
import { fmt } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import ProductImage from "@/components/ProductImage";

const pctChange = (a: number, b: number) => (b ? Math.round(((a - b) * 100) / b) : null);
const one = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

export default async function Performance({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string; d?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const { t } = getT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const days = sp.d === "30" ? 30 : 7;
  const v = await visibility(partner.supabase, shop.id, days);
  const qs = (d: number) => {
    const u = new URLSearchParams({ ...(partner.shops.length > 1 ? { shop: shop.id } : {}), d: String(d) });
    return `?${u}`;
  };
  const kpis: [string, string, number | null][] = [
    [v.cur.imp.toLocaleString("fr-FR"), pt.kImp, pctChange(v.cur.imp, v.prev.imp)],
    [v.cur.clicks.toLocaleString("fr-FR"), pt.kClicks, pctChange(v.cur.clicks, v.prev.clicks)],
    [`${one(v.cur.ctr)} %`, pt.kCtr, v.prev.ctr ? Math.round(v.cur.ctr - v.prev.ctr) : null],
    [v.cur.pos ? one(v.cur.pos) : "—", pt.kPos, v.prev.pos && v.cur.pos ? Math.round((v.prev.pos - v.cur.pos) * 10) / 10 : null],
  ];

  return (
    <div className="space-y-10">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{pt.perfTitle}</h2>
            <p className="max-w-3xl text-sm text-ink-soft">{pt.perfSub}</p>
          </div>
          <div className="flex gap-1 rounded-md border border-line p-0.5 text-sm">
            {[7, 30].map((d) => (
              <Link key={d} href={lp(lang, "/espace-para/performance") + qs(d)} className={`rounded px-3 py-1 ${d === days ? "bg-brand text-white" : "text-ink-soft hover:text-ink"}`}>
                {pt.period(d)}
              </Link>
            ))}
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map(([val, label, change], i) => (
            <div key={label} className="rounded-lg border border-line p-4">
              <dt className="text-2xl font-semibold num">{val}</dt>
              <dd className="mt-0.5 text-xs text-ink-soft">{label}</dd>
              <dd className={`mt-1 text-xs num ${change == null || change === 0 ? "text-ink-soft" : change > 0 ? "text-brand" : "text-deal"}`}>
                {i === 3 ? (change == null ? pt.posHint : `${change > 0 ? "+" : ""}${one(change)} · ${pt.posHint}`) : i === 2 ? (change == null ? pt.vsPrevPct(null) : `${change > 0 ? "+" : ""}${change} pt`) : pt.vsPrevPct(change)}
              </dd>
            </div>
          ))}
        </dl>
        {!v.cur.imp ? <p className="mt-4 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noImp}</p> : null}
      </section>

      {v.categories.length ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{pt.catPerf}</h2>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium" />
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colImp}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colClicks}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colCtr}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colPos}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colBestPct}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {v.categories.slice(0, 15).map((c) => {
                  const drop = pctChange(c.clicks, c.prevClicks);
                  return (
                    <tr key={c.key}>
                      <td className="px-3 py-2">{t.catNames[c.key] || c.key}</td>
                      <td className="px-3 py-2 text-end num">{c.imp.toLocaleString("fr-FR")}</td>
                      <td className="px-3 py-2 text-end num">
                        {c.clicks}
                        {drop != null && drop !== 0 ? <span className={`ms-1 text-xs ${drop > 0 ? "text-brand" : "text-deal"}`}>{drop > 0 ? "+" : ""}{drop} %</span> : null}
                      </td>
                      <td className="px-3 py-2 text-end num">{one(c.ctr)} %</td>
                      <td className="px-3 py-2 text-end num">{c.avgPos ? one(c.avgPos) : "—"}</td>
                      <td className="px-3 py-2 text-end num">{c.compared ? `${Math.round((c.cheapest * 100) / c.compared)} %` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {v.products.length ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{pt.topProducts}</h2>
          <ul className="divide-y divide-line rounded-lg border border-line text-sm">
            {v.products.slice(0, 30).map((r) => (
              <li key={r.p.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
                <span className="h-10 w-10 shrink-0">
                  <ProductImage images={r.p.images} alt="" className="h-full w-full object-contain" />
                </span>
                <Link href={lp(lang, `/produit/${r.p.slug}`)} target="_blank" className="min-w-0 flex-1 basis-[calc(100%-3.25rem)] hover:text-brand sm:basis-0">
                  <span className="block text-xs uppercase text-ink-soft">{r.p.brand}</span>
                  <span className="line-clamp-1" dir="auto">
                    {r.p.title}
                  </span>
                </Link>
                <span className="ms-[3.25rem] grid grid-cols-4 gap-4 text-end text-xs sm:ms-0">
                  <span>
                    <span className="block text-ink-soft">{pt.colImp}</span>
                    <span className="text-sm num">{r.imp}</span>
                  </span>
                  <span>
                    <span className="block text-ink-soft">{pt.colClicks}</span>
                    <span className="text-sm num">{r.clicks}</span>
                  </span>
                  <span>
                    <span className="block text-ink-soft">{pt.colPos}</span>
                    <span className={`text-sm font-semibold num ${r.pos && r.pos <= 1.5 ? "text-brand" : ""}`}>{r.pos ? one(r.pos) : "—"}</span>
                  </span>
                  <span>
                    <span className="block text-ink-soft">{pt.colMyPrice}</span>
                    <span className={`text-sm num ${r.best != null && r.mine != null && r.mine > r.best ? "text-deal" : "text-brand"}`}>{fmt(r.mine)}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
