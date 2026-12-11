import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { getPT } from "@/lib/i18n-partner";
import { conversionStats, getPartner, getSubscription } from "@/lib/partner";
import { fmt, getProductById } from "@/lib/catalog";
import { fmtDate } from "@/lib/i18n";
import { lp, SITE_URL, type Lang } from "@/lib/site";

export default async function Orders({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const sub = await getSubscription(partner.supabase, shop.id);
  const pct = sub?.commission_pct ?? 2;
  const stats = await conversionStats(partner.supabase, shop.id, pct);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const shopQuery = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const kpis: [string, string][] = [
    [String(stats.thisMonth.orders), pt.kOrders],
    [`${fmt(stats.thisMonth.revenue)} ${cur}`, pt.kRevenue],
    [`${fmt(stats.thisMonth.commission)} ${cur}`, `${pt.kCommission} (${pct} %)`],
  ];
  const webhook = `POST ${SITE_URL}/api/conversion  {"key":"${sub?.tracking_key ?? "VOTRE_CLE"}","click":"{pmclid}","order":"{numero}","total":89.5,"currency":"TND"}`;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-semibold">{pt.ordersTitle}</h2>
        <p className="mb-4 max-w-3xl text-sm text-ink-soft">{pt.ordersSub}</p>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {kpis.map(([v, l]) => (
            <div key={l} className="rounded-lg border border-line p-4">
              <dt className="text-2xl font-semibold num">{v}</dt>
              <dd className="mt-0.5 text-xs text-ink-soft">{l}</dd>
            </div>
          ))}
        </dl>
        {stats.rows.length ? (
          <div className="mt-4 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colDate}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colOrder}</th>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colFirstProduct}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colAmount}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.rows.slice(0, 200).map((r) => {
                  const p = r.product_id ? getProductById(r.product_id) : undefined;
                  return (
                    <tr key={r.order_ref} className={r.cancelled ? "text-ink-soft line-through" : ""}>
                      <td className="whitespace-nowrap px-3 py-2">{fmtDate(r.created_at, lang)}</td>
                      <td className="px-3 py-2 num">#{r.order_ref}</td>
                      <td className="px-3 py-2">
                        {p ? (
                          <Link href={`${lp(lang, `/espace-para/produit/${p.slug}`)}${shopQuery}`} className="line-clamp-1 hover:text-brand" dir="auto">
                            {p.title}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-2 text-end font-semibold num">
                        {r.cancelled ? <span className="me-2 text-xs font-normal no-underline">{pt.cancelled}</span> : null}
                        {fmt(r.total)} {r.currency === "TND" ? cur : r.currency}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noOrders}</p>
        )}
      </section>

      <section className="rounded-lg border border-line p-5">
        <h2 className="text-lg font-semibold">{pt.installTitle}</h2>
        {sub ? (
          <div className="mt-4 grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="font-medium">{pt.installWoo}</h3>
              <ol className="mt-2 list-decimal space-y-1.5 ps-5 text-sm">
                {pt.installSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <a href="/plugin/paramin-conversions.zip" download className="mt-4 inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand/90">
                <Download className="h-4 w-4" />
                {pt.download}
              </a>
            </div>
            <div className="space-y-5">
              <div>
                <p className="text-sm font-medium">{pt.yourKey}</p>
                <code className="mt-1 block select-all break-all rounded-md border border-line bg-mist px-3 py-2 text-sm" dir="ltr">
                  {sub.tracking_key}
                </code>
                <p className="mt-1 text-xs text-ink-soft">{pt.keyHint}</p>
              </div>
              <div>
                <p className="text-sm font-medium">{pt.otherTitle}</p>
                <p className="mt-1 text-xs text-ink-soft">{pt.otherSub}</p>
                <code className="mt-2 block select-all break-all rounded-md border border-line bg-mist px-3 py-2 text-xs" dir="ltr">
                  {webhook}
                </code>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">{pt.noSub}</p>
        )}
      </section>
    </div>
  );
}
