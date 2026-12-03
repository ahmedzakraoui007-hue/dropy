import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getPT } from "@/lib/i18n-partner";
import { alerts, clickStats, competitiveness, conversionStats, getPartner, history, opportunities, positioning, priceDistribution, visibility } from "@/lib/partner";
import { getT } from "@/lib/i18n";
import { fmt, getProductById } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";

export default async function Overview({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<{ shop?: string }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const pt = getPT(lang);
  const partner = await getPartner();
  if (!partner) redirect(lp(lang, "/espace-para/connexion"));
  const shop = partner.shops.find((s) => s.id === sp.shop) || partner.shops[0];
  if (!shop) return null;
  const pos = positioning(shop.id);
  const opp = opportunities(shop.id);
  const score = competitiveness(shop.id);
  const [clicks, al, conv, vis, hist] = await Promise.all([clickStats(partner.supabase, shop.id), alerts(partner.supabase, shop.id), conversionStats(partner.supabase, shop.id, 2), visibility(partner.supabase, shop.id, 7), history(partner.supabase, shop.id)]);
  const { t } = getT(lang);
  const dist = priceDistribution(shop.id);
  const quick = pos.losses.filter((l) => ((l.mine - l.other) * 100) / l.other < 3).length;
  const drop = vis.categories.filter((c) => c.prevClicks >= 3 && c.clicks < c.prevClicks).map((c) => ({ key: c.key, pct: Math.round(((c.clicks - c.prevClicks) * 100) / c.prevClicks) })).sort((a, b) => a.pct - b.pct)[0];
  const summary = [pt.sClicks(clicks.last7, clicks.prev7), drop ? pt.sCatDrop(t.catNames[drop.key] || drop.key, drop.pct) : null, al.undercut.length ? pt.sUndercut(al.undercut.length) : null, score.n ? pt.sScore(score.score, score.n) : null, quick ? pt.sQuick(quick) : null].filter(Boolean) as string[];
  const points = hist.filter((h) => h.compared).map((h) => ({ day: h.day, v: Math.round((h.within2 * 100) / h.compared) }));
  const bars: [string, number, string][] = [
    [pt.distCheap, dist.cheapest, "bg-brand"],
    [pt.distClose, dist.close, "bg-brand/50"],
    [pt.distAbove, dist.above, "bg-amber-400"],
    [pt.distFar, dist.far, "bg-deal"],
  ];
  const pct = (n: number) => (pos.compared ? Math.round((n * 100) / pos.compared) : 0);
  const q = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const maxDay = Math.max(1, ...clicks.days.map((d) => d.n));
  const kpis: [string, string, string?][] = [
    [String(clicks.last7), pt.kVisits7, pt.vsPrev(clicks.last7 - clicks.prev7)],
    [String(clicks.total30), pt.kVisits30],
    [String(conv.thisMonth.orders), pt.kOrders, `${fmt(conv.thisMonth.revenue)} DT`],
    [pos.listed.toLocaleString("fr-FR"), pt.kListed, `${pos.compared.toLocaleString("fr-FR")} ${pt.kCompared}`],
    [`${pct(pos.cheapest)} %`, pt.kCheapest, `${pos.cheapest.toLocaleString("fr-FR")}`],
    [`${pct(pos.priciest)} %`, pt.kPriciest, `${pos.priciest.toLocaleString("fr-FR")}`],
  ];
  const actions: [string, string][] = [
    ...(al.undercut.length ? [[pt.actionAlerts(al.undercut.length), `/espace-para/alertes${q}`] as [string, string]] : []),
    [pt.actionLosses(pos.losses.length), `/espace-para/prix${q}`],
    [pt.actionStock(opp.outOfStock.length), `/espace-para/opportunites${q}#rupture`],
    [pt.actionMissing(opp.missing.length), `/espace-para/opportunites${q}`],
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-brand/30 bg-brand-tint/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">{pt.summaryTitle}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed">{summary.join(" ")}</p>
      </section>
      {score.n ? (
        <section className="flex flex-col gap-4 rounded-lg border border-line p-4 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0" dir="ltr">
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-mist" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.9" fill="none" className={score.score >= 70 ? "stroke-brand" : score.score >= 45 ? "stroke-amber-400" : "stroke-deal"} strokeWidth="3.5" strokeDasharray={`${score.score} 100`} pathLength={100} strokeLinecap="round" />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-2xl font-semibold num">{score.score}</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase text-ink-soft">{pt.scoreTitle}</p>
            <p className="text-lg font-semibold">{pt.scoreLevel(score.score)}</p>
            <p className="mt-1 text-sm text-ink-soft">{pt.scoreSub(score.within, score.n)}</p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <Link href={lp(lang, `/espace-para/prix${q}`)} className="text-brand hover:underline">{pt.tabs.prix}</Link>
              <Link href={lp(lang, `/espace-para/concurrents${q}`)} className="text-brand hover:underline">{pt.tabs.concurrents}</Link>
              <Link href={lp(lang, `/espace-para/analyse${q}`)} className="text-brand hover:underline">{pt.tabs.analyse}</Link>
            </p>
          </div>
        </section>
      ) : null}
      {dist.n ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-line p-4">
            <h3 className="font-semibold">{pt.distTitle}</h3>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-mist" dir="ltr">
              {bars.map(([l, n, c]) => (n ? <span key={l} className={c} style={{ width: `${(n * 100) / dist.n}%` }} /> : null))}
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {bars.map(([l, n, c]) => (
                <li key={l} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${c}`} />
                  <span className="text-ink-soft">{l}</span>
                  <span className="ms-auto font-semibold num">{Math.round((n * 100) / dist.n)} %</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink-soft">{pt.distAvg(dist.avgGap)}</p>
          </div>
          <div className="rounded-lg border border-line p-4">
            <h3 className="font-semibold">{pt.trendTitle}</h3>
            {points.length >= 2 ? (
              <svg viewBox="0 0 300 90" className="mt-3 h-28 w-full" preserveAspectRatio="none">
                <polyline fill="none" className="stroke-brand" strokeWidth="2" vectorEffect="non-scaling-stroke" points={points.map((p, i) => `${(i * 300) / (points.length - 1)},${88 - p.v * 0.86}`).join(" ")} />
              </svg>
            ) : (
              <p className="mt-3 rounded-md bg-mist p-3 text-sm text-ink-soft">{pt.trendEmpty}</p>
            )}
            {points.length >= 2 ? (
              <p className="mt-1 flex justify-between text-xs text-ink-soft num" dir="ltr">
                <span>{points[0].day.slice(5)} · {points[0].v}</span>
                <span>{points[points.length - 1].day.slice(5)} · {points[points.length - 1].v}</span>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {kpis.map(([v, l, sub], i) => (
          <div key={l} className="rounded-lg border border-line p-3">
            <dt className={`text-2xl font-semibold num ${i === 4 ? "text-brand" : i === 5 ? "text-deal" : ""}`}>{v}</dt>
            <dd className="mt-0.5 text-xs text-ink-soft">{l}</dd>
            {sub ? <dd className="mt-1 text-xs text-ink-soft num">{sub}</dd> : null}
          </div>
        ))}
      </dl>

      <section>
        <h3 className="mb-2 border-b border-line pb-2 font-semibold">{pt.actionsTitle}</h3>
        <ul className="divide-y divide-line">
          {actions.map(([label, href]) => (
            <li key={href}>
              <Link href={lp(lang, href)} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-brand">
                {label}
                <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="mb-3 border-b border-line pb-2 font-semibold">{pt.visitsChart}</h3>
        {clicks.total30 ? (
          <div className="flex h-36 items-end gap-1" dir="ltr">
            {clicks.days.map((d) => (
              <div key={d.day} className="group relative flex-1">
                <div className="rounded-t bg-brand/80 group-hover:bg-brand" style={{ height: `${Math.max(2, (d.n / maxDay) * 136)}px` }} />
                <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] text-paper group-hover:block">
                  {d.day.slice(5)} · {d.n}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noClicks}</p>
        )}
        <p className="mt-2 text-xs text-ink-soft">{pt.utmNote}</p>
      </section>

      {clicks.top.length ? (
        <section>
          <h3 className="mb-2 border-b border-line pb-2 font-semibold">{pt.topClicked}</h3>
          <ul className="divide-y divide-line text-sm">
            {clicks.top.map((t) => {
              const p = getProductById(t.id);
              return (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                  {p ? (
                    <Link href={lp(lang, `/produit/${p.slug}`)} target="_blank" className="hover:text-brand">
                      {t.title}
                    </Link>
                  ) : (
                    <span>{t.title}</span>
                  )}
                  <span className="shrink-0 text-ink-soft num">
                    {t.n} {pt.clicks}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
