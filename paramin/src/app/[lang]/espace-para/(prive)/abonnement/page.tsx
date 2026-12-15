import { redirect } from "next/navigation";
import { Check } from "lucide-react";
import { getPT } from "@/lib/i18n-partner";
import { conversionStats, getPartner, getSubscription, subscriptionState } from "@/lib/partner";
import { fmt } from "@/lib/catalog";
import { fmtDate, getT } from "@/lib/i18n";
import { CONTACT_EMAIL, lp, type Lang } from "@/lib/site";

export default async function Billing({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const { t } = getT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const sub = await getSubscription(partner.supabase, shop.id);
  const st = subscriptionState(sub);
  const pct = sub?.commission_pct ?? 2;
  const stats = await conversionStats(partner.supabase, shop.id, pct);
  const monthLabel = (m: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-TN" : "fr-FR", { month: "long", year: "numeric" });
  const cur = lang === "ar" ? "د.ت" : "DT";
  const line =
    st.kind === "trial" && sub?.trial_ends_at ? pt.subTrialEnds(fmtDate(sub.trial_ends_at, lang)) : st.kind === "active" && sub?.paid_until ? pt.subPaidUntil(fmtDate(sub.paid_until, lang)) : st.kind === "expired" ? pt.subExpired : pt.stNone;

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-lg border border-line p-5">
          <p className="text-xs uppercase text-ink-soft">{pt.subTitle}</p>
          <p className="mt-1 text-xl font-semibold">
            {t.planPartner} · {shop.name}
          </p>
          <p className="mt-1 text-sm">{sub ? <>{sub.price_year} {lang==="ar"?"د.ت سنوياً":"DT/an"} · {pct} % {lang==="ar"?"من الطلبيات المتتبعة":"des commandes suivies"}</> : pt.subPrice}</p>
          <p className={`mt-3 rounded-md px-3 py-2 text-sm ${st.kind === "expired" || (st.kind === "trial" && st.daysLeft <= 7) ? "bg-deal-tint text-deal" : "bg-brand-tint text-brand"}`}>{line}</p>
          <p className="mt-5 text-sm font-medium">{pt.included}</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {t.planPartnerItems.map((i) => (
              <li key={i} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-line p-5">
          <h2 className="font-semibold">{pt.payTitle}</h2>
          <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm">
            {pt.paySteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Paramini Partenaire : ${shop.name}`)}`} className="mt-4 inline-block rounded-md bg-brand px-3 py-2 text-sm font-medium text-white hover:bg-brand/90">
            {CONTACT_EMAIL}
          </a>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">{lang==="ar"?"العمولة":"Commission"} · {pct} %</h2>
        <p className="mb-3 max-w-3xl text-sm text-ink-soft">{pt.commissionSub}</p>
        {stats.months.length ? (
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-mist text-xs text-ink-soft">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium">{pt.colMonth}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colOrders}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colRevenue}</th>
                  <th className="px-3 py-2.5 text-end font-medium">{pt.colCommission}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.months.map((m) => (
                  <tr key={m.month}>
                    <td className="px-3 py-2 capitalize">{monthLabel(m.month)}</td>
                    <td className="px-3 py-2 text-end num">{m.orders}</td>
                    <td className="px-3 py-2 text-end num">{fmt(m.revenue)} {cur}</td>
                    <td className="px-3 py-2 text-end font-semibold num">{fmt(m.commission)} {cur}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noOrders}</p>
        )}
      </section>
    </div>
  );
}
