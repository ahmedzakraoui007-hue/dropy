import Link from "next/link";
import { redirect } from "next/navigation";
import { getPT } from "@/lib/i18n-partner";
import { getPartner, getSubscription, hasProAccess, trends } from "@/lib/partner";
import { lp, type Lang } from "@/lib/site";

export default async function Trends({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  if (!hasProAccess(await getSubscription(partner.supabase, shop.id))) redirect(`${lp(lang, "/espace-para/abonnement")}?shop=${encodeURIComponent(shop.id)}&locked=1`);
  const tr = await trends(partner.supabase, shop.id);
  const searchUrl = (q: string, mine = false) => `${lp(lang, "/recherche")}?q=${encodeURIComponent(q)}${mine ? `&shop=${encodeURIComponent(shop.id)}` : ""}`;
  const change = (n: number, prev: number) => (prev ? Math.round(((n - prev) * 100) / prev) : null);

  return (
    <div className="space-y-10">
      <section>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              [tr.total.toLocaleString("fr-FR"), pt.kSearches],
              [tr.unique.toLocaleString("fr-FR"), pt.kUnique],
              [`${tr.zeroPct.toLocaleString("fr-FR")} %`, pt.kZero],
            ] as [string, string][]
          ).map(([v, l]) => (
            <div key={l} className="rounded-lg border border-line p-4">
              <dt className="text-2xl font-semibold num">{v}</dt>
              <dd className="mt-0.5 text-xs text-ink-soft">{l}</dd>
            </div>
          ))}
        </dl>
        {!tr.total ? <p className="mt-4 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noSearch}</p> : null}
      </section>

      {tr.missing.length ? (
        <section className="rounded-lg border border-deal/40 bg-deal-tint/40 p-4">
          <h2 className="font-semibold">{pt.missTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.missSub}</p>
          <div className="flex flex-wrap gap-2">
            {tr.missing.map((e) => (
              <Link key={e.q} href={searchUrl(e.q)} target="_blank" className="rounded-full border border-line bg-paper px-3 py-1 text-sm hover:border-brand" dir="auto">
                {e.q} <span className="text-xs text-ink-soft num">· {e.n}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {tr.top.length ? (
        <section>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">#</th>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colQuery}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colVolume}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colTrend}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colYours}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tr.top.map((e, i) => {
                  const c = change(e.n, e.prev);
                  return (
                    <tr key={e.q}>
                      <td className="px-3 py-2 text-ink-soft num">{i + 1}</td>
                      <td className="px-3 py-2">
                        <Link href={searchUrl(e.q)} target="_blank" className="hover:text-brand hover:underline" dir="auto">
                          {e.q}
                        </Link>
                      </td>
                      <td className="px-3 py-2 text-end num">{e.n}</td>
                      <td className={`px-3 py-2 text-end num ${c == null ? "text-ink-soft" : c >= 0 ? "text-brand" : "text-deal"}`}>{c == null ? pt.vsPrevPct(null) : `${c > 0 ? "+" : ""}${c} %`}</td>
                      <td className="px-3 py-2 text-end">
                        {e.mine ? (
                          <Link href={searchUrl(e.q, true)} target="_blank" className="text-brand hover:underline num">
                            {pt.yoursN(e.mine, e.all)}
                          </Link>
                        ) : (
                          <span className="text-deal">{pt.yoursNone}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tr.unmet.length ? (
        <section>
          <h2 className="font-semibold">{pt.unmetTitle}</h2>
          <p className="mb-3 text-sm text-ink-soft">{pt.unmetSub}</p>
          <ul className="flex flex-wrap gap-2">
            {tr.unmet.map((e) => (
              <li key={e.q} className="rounded-full border border-line px-3 py-1 text-sm" dir="auto">
                {e.q} <span className="text-xs text-ink-soft num">· {e.n}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
