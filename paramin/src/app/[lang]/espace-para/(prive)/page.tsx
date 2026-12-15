import {assess} from "@/lib/quality";
import { convertedClicks } from "@/lib/market";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Bell, Check, Circle, PackageX, TrendingDown, TrendingUp } from "lucide-react";
import { getPT } from "@/lib/i18n-partner";
import { alerts, clickStats, competitiveness, conversionStats, getPartner, getSettings, history, marginRoom, opportunities, positioning, priceDistribution, visibility } from "@/lib/partner";
import { getT } from "@/lib/i18n";
import { fmt, getProductById, getShop, type Product } from "@/lib/catalog";
import ProductImage from "@/components/ProductImage";
import { lp, type Lang } from "@/lib/site";

const delta = (a: number, b: number) => (b ? Math.round(((a - b) * 100) / b) : null);

function Kpi({ value, label, sub, tone }: { value: string; label: string; sub?: string | null; tone?: "up" | "down" | null }) {
  return (
    <div className="rounded-lg border border-line p-4">
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="mt-1 text-3xl font-semibold tracking-tight num">{value}</p>
      {sub ? <p className={`mt-1 text-xs num ${tone === "up" ? "text-brand" : tone === "down" ? "text-deal" : "text-ink-soft"}`}>{sub}</p> : null}
    </div>
  );
}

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
  const margin = marginRoom(shop.id);
  const score = competitiveness(shop.id);
  const dist = priceDistribution(shop.id);
  const [clicks, al, conv, vis, hist, settings] = await Promise.all([
    clickStats(partner.supabase, shop.id),
    alerts(partner.supabase, shop.id),
    conversionStats(partner.supabase, shop.id, 2),
    visibility(partner.supabase, shop.id, 7),
    history(partner.supabase, shop.id),
    getSettings(partner.supabase, shop.id),
  ]);
  const { t } = getT(lang);
  const q = partner.shops.length > 1 ? `?shop=${encodeURIComponent(shop.id)}` : "";
  const attention=clicks.top.flatMap(row=>{
    const p=getProductById(row.id);
    if(!p)return [];
    const {offers,conflict,unusual}=assess(p,{});
    const mine=offers.find(o=>o.shop===shop.id);
    if(!mine || conflict || unusual || offers.length<2)return [];
    const gap=mine.price-offers[0].price;
    return gap>0?[{p,gap,clicks:row.n}]:[];
  }).sort((a,b)=>b.clicks-a.clicks||a.gap-b.gap).slice(0,3);
  const quick = pos.losses.filter((l) => ((l.mine - l.other) * 100) / l.other < 3).length;
  const drop = vis.categories.filter((c) => c.prevClicks >= 3 && c.clicks < c.prevClicks).map((c) => ({ key: c.key, pct: Math.round(((c.clicks - c.prevClicks) * 100) / c.prevClicks) })).sort((a, b) => a.pct - b.pct)[0];
  const summary = [pt.sClicks(clicks.last7, clicks.prev7), drop ? pt.sCatDrop(t.catNames[drop.key] || drop.key, drop.pct) : null, al.undercut.length ? pt.sUndercut(al.undercut.length) : null, score.n ? pt.sScore(score.score, score.n) : null, quick ? pt.sQuick(quick) : null].filter(Boolean) as string[];
  const points = hist.filter((h) => h.compared).map((h) => ({ day: h.day, v: Math.round((h.within2 * 100) / h.compared) }));
  const weekAgo = points.length >= 2 ? points[Math.max(0, points.length - 8)].v : null;
  const scoreChange = weekAgo != null ? score.score - weekAgo : null;
  const visitsChange = delta(clicks.last7, clicks.prev7);
  const impChange = delta(vis.cur.imp, vis.prev.imp);
  const steps: [boolean, string, string][] = [
    [settings.followed.length > 0, pt.setupFollow, `/espace-para/concurrents${q}`],
    [settings.shipping_fee != null || settings.free_shipping_from != null, pt.setupShipping, `/espace-para/reglages${q}`],
  ];
  const done = steps.filter((s) => s[0]).length;
  const allPriorities: [number, string, string, string][] = [
    [al.undercut.length, pt.prUndercut, `/espace-para/alertes${q}`, "text-deal"],
    [quick, pt.prQuick, `/espace-para/prix${q}${q ? "&" : "?"}f=quick`, "text-brand"],
    [margin.room.length, pt.prMargin(fmt(margin.room.length ? margin.total / margin.room.length : 0)), `/espace-para/marge${q}`, "text-brand"],
    [pos.losses.length, pt.prLosses, `/espace-para/prix${q}`, "text-ink"],
    [opp.outOfStock.length, pt.prStock, `/espace-para/opportunites${q}#rupture`, "text-ink"],
    [opp.missing.length, pt.prMissing, `/espace-para/opportunites${q}`, "text-ink"],
  ];
  const priorities = allPriorities.filter((x) => x[0] > 0);
  const imp = (id: string) => vis.impressionsByProduct.get(id) || 0;
  const target = (v: number) => fmt(Math.max(0, Math.floor((v - 0.1) * 10) / 10));
  const used = new Set<string>();
  const actions: { p: Product; text: string; tag: string; icon: typeof Bell; tone: string }[] = [];
  const add = (p: Product, text: string, tag: string, icon: typeof Bell, tone: string) => {
    if (used.has(p.id)) return;
    used.add(p.id);
    actions.push({ p, text, tag, icon, tone });
  };
  for (const a of al.undercut.slice(0, 2)) if (a.newPrice != null) add(a.p, pt.actUndercut(getShop(a.shop)?.name ?? a.shop, fmt(a.newPrice), target(a.newPrice)), pt.actTagAlert, Bell, "bg-deal-tint text-deal");
  const quickList = pos.losses.filter((l) => ((l.mine - l.other) * 100) / l.other < 3).sort((a, b) => imp(b.p.id) - imp(a.p.id) || b.competitors - a.competitors);
  for (const l of quickList.slice(0, 3)) add(l.p, pt.actQuick(fmt(l.mine), target(l.other)), pt.actTagPrice, TrendingDown, "bg-brand-tint text-brand");
  for (const r of [...margin.room].sort((x, y) => imp(y.p.id) - imp(x.p.id) || y.competitors - x.competitors).slice(0, 2)) add(r.p, pt.actRaise(fmt(r.mine), fmt(r.possible), fmt(r.gain)), pt.actTagMargin, TrendingUp, "bg-[#eef2ff] text-[#4338ca]");
  for (const p of opp.outOfStock.slice(0, 1)) add(p, pt.actRestock(p.inStockCount), pt.actTagStock, PackageX, "bg-mist text-ink");
  const bars: [string, number, string][] = [
    [pt.distCheap, dist.cheapest, "bg-brand"],
    [pt.distClose, dist.close, "bg-brand/50"],
    [pt.distAbove, dist.above, "bg-amber-400"],
    [pt.distFar, dist.far, "bg-deal"],
  ];
  const weekly = [
    lang==="ar"?["المؤشر","آخر 7 أيام","الأيام السبعة السابقة"]:["Indicateur","7 derniers jours","7 jours précédents"],
    [pt.kVisits7,clicks.last7,clicks.prev7],
    [pt.kImp7,vis.cur.imp,vis.prev.imp],
    ...vis.categories.map(c=>[(t.catNames[c.key]||c.key)+" · "+pt.kVisits7,c.clicks,c.prevClicks])
  ].map(row=>row.map(cell=>'"'+String(cell).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(";")).join("\r\n");
  const maxDay = Math.max(1, ...clicks.days.map((d) => d.n));

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-brand/25 bg-gradient-to-br from-brand-tint to-paper p-5">
        <h2 className="text-xl font-semibold">{pt.hello(shop.name)}</h2>
        <p className="mt-2 max-w-4xl text-[15px] leading-relaxed">{summary.join(" ")}</p>
        <a className="mt-2 inline-block py-2 text-sm font-semibold text-brand-deep underline" download={"paramini-"+shop.id+"-"+new Date().toISOString().slice(0,10)+".csv"} href={"data:text/csv;charset=utf-8,%EF%BB%BF"+encodeURIComponent(weekly)}>{lang==="ar"?"تحميل التقرير الأسبوعي CSV":"Télécharger mon bilan sur 7 jours · CSV"}</a>
      </section>

      {actions.length ? (
        <section>
          <h3 className="font-semibold">{pt.todayTitle}</h3>
          <p className="mb-3 text-sm text-ink-soft">{pt.todaySub}</p>
          <ol className="divide-y divide-line rounded-xl border border-line">
            {actions.slice(0, 3).map((a) => {
              const Icon = a.icon;
              return (
                <li key={a.p.id}>
                  <Link href={lp(lang, `/espace-para/produit/${a.p.slug}`) + q} className="group flex items-center gap-3 p-3 hover:bg-mist/60">
                    <span className="h-11 w-11 shrink-0">
                      <ProductImage images={a.p.images} alt="" className="h-full w-full object-contain" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold ${a.tone}`}>
                          <Icon className="h-3 w-3" />
                          {a.tag}
                        </span>
                        <span className="truncate text-xs text-ink-soft" dir="auto">{a.p.brand}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-medium" dir="auto">{a.p.title}</span>
                      <span className="block text-sm text-ink-soft num">{a.text}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {done < steps.length ? (
        <section className="rounded-lg border border-line p-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-semibold">{pt.setupTitle}</h3>
            <span className="text-xs text-ink-soft num">{pt.setupProgress(done, steps.length)}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist" dir="ltr">
            <span className="block h-full bg-brand" style={{ width: `${(done * 100) / steps.length}%` }} />
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {steps.map(([ok, label, href]) => (
              <li key={label}>
                <Link href={lp(lang, href)} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${ok ? "border-line text-ink-soft line-through" : "border-brand/40 hover:bg-brand-tint"}`}>
                  {ok ? <Check className="h-4 w-4 shrink-0 text-brand" /> : <Circle className="h-4 w-4 shrink-0 text-brand" />}
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi value={String(clicks.last7)} label={pt.kVisits7} sub={visitsChange == null ? null : pt.vsPrevPct(visitsChange)} tone={visitsChange == null ? null : visitsChange >= 0 ? "up" : "down"} />
        <Kpi value={vis.cur.imp.toLocaleString("fr-FR")} label={pt.kImp7} sub={impChange == null ? null : pt.vsPrevPct(impChange)} tone={impChange == null ? null : impChange >= 0 ? "up" : "down"} />
        {conv.rows.length ? <Kpi value={String(conv.thisMonth.orders)} label={pt.kOrders} sub={`${fmt(conv.thisMonth.revenue)} DT`} /> : <Kpi value={String(clicks.total30)} label={lang==="ar"?"نقرات نحو المتجر · 30 يومًا":"Clics sortants · 30 j"} sub={lang==="ar"?"لا توجد طلبيات متتبعة":"Aucune commande suivie"} />}
        <Kpi value={score.n ? `${score.score}/100` : "—"} label={pt.kScoreShort} sub={scoreChange == null ? pt.scoreLevel(score.score) : pt.scoreDelta(scoreChange)} tone={scoreChange == null ? null : scoreChange >= 0 ? "up" : "down"} />
      </section>
      {conv.rows.length && clicks.total30 ? <p className="text-sm text-ink-soft">{pt.matchedClicks(convertedClicks(clicks.clickIds, conv.rows), clicks.total30)}</p> : null}

      {priorities.length ? (
        <section>
          <h3 className="mb-3 font-semibold">{pt.prioritiesTitle}</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {priorities.map(([n, label, href, tone]) => (
              <li key={label}>
                <Link href={lp(lang, href)} className="group flex h-full items-center gap-4 rounded-lg border border-line p-4 transition hover:border-brand hover:shadow-sm">
                  <span className={`text-3xl font-semibold tabular-nums ${tone}`}>{n.toLocaleString("fr-FR")}</span>
                  <span className="flex-1 text-sm leading-snug">{label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-soft transition group-hover:translate-x-0.5 group-hover:text-brand rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {score.n ? (
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="flex items-center gap-4 rounded-lg border border-line p-4">
            <div className="relative h-24 w-24 shrink-0" dir="ltr">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-mist" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.9" fill="none" className={score.score >= 70 ? "stroke-brand" : score.score >= 45 ? "stroke-amber-400" : "stroke-deal"} strokeWidth="3.5" strokeDasharray={`${score.score} 100`} pathLength={100} strokeLinecap="round" />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-2xl font-semibold num">{score.score}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase text-ink-soft">{pt.scoreTitle}</p>
              <p className="font-semibold">{pt.scoreLevel(score.score)}</p>
              <p className="mt-1 text-xs text-ink-soft">{pt.scoreSub(score.within, score.n)}</p>
            </div>
          </div>
          <div className="rounded-lg border border-line p-4">
            <h3 className="text-sm font-semibold">{pt.distTitle}</h3>
            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-mist" dir="ltr">
              {bars.map(([l, n, c]) => (n ? <span key={l} className={c} style={{ width: `${(n * 100) / dist.n}%` }} /> : null))}
            </div>
            <ul className="mt-3 space-y-1 text-xs">
              {bars.map(([l, n, c]) => (
                <li key={l} className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${c}`} />
                  <span className="text-ink-soft">{l}</span>
                  <span className="ms-auto font-semibold num">{dist.n ? Math.round((n * 100) / dist.n) : 0} %</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line p-4">
            <h3 className="text-sm font-semibold">{pt.trendTitle}</h3>
            {points.length >= 2 ? (
              <>
                <svg viewBox="0 0 300 90" className="mt-3 h-24 w-full" preserveAspectRatio="none">
                  <polyline fill="none" className="stroke-brand" strokeWidth="2" vectorEffect="non-scaling-stroke" points={points.map((p, i) => `${(i * 300) / (points.length - 1)},${88 - p.v * 0.86}`).join(" ")} />
                </svg>
                <p className="mt-1 flex justify-between text-xs text-ink-soft num" dir="ltr">
                  <span>{points[0].day.slice(5)} · {points[0].v}</span>
                  <span>{points[points.length - 1].day.slice(5)} · {points[points.length - 1].v}</span>
                </p>
              </>
            ) : (
              <p className="mt-3 rounded-md bg-mist p-3 text-xs text-ink-soft">{pt.trendEmpty}</p>
            )}
          </div>
        </section>
      ) : null}

      <section className="rounded-lg border border-line p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold">{pt.visitsChart}</h3>
          <span className="text-xs text-ink-soft num">{clicks.total30} · {pt.axisDays}</span>
        </div>
        {clicks.total30 ? (
          <div className="mt-4 flex h-40 items-end gap-1" dir="ltr">
            {clicks.days.map((d) => (
              <div key={d.day} className="group relative flex h-full flex-1 items-end">
                <div className="w-full rounded-t bg-brand/70 group-hover:bg-brand" style={{ height: `${Math.max(2, (d.n / maxDay) * 100)}%` }} />
                <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] text-paper group-hover:block">
                  {d.day.slice(5)} · {d.n}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-md bg-mist p-4 text-sm text-ink-soft">{pt.noClicks}</p>
        )}
        <p className="mt-2 text-xs text-ink-soft">{pt.utmNote}</p>
      </section>

      {attention.length>0 && <section className="rounded-2xl border border-line bg-brand-tint p-4">
        <h3 className="font-semibold">{lang==="ar"?"أسعار للمراجعة حسب النقرات":"Prix à revoir sur les produits les plus cliqués"}</h3>
        <p className="mt-1 text-xs text-ink-soft">{lang==="ar"?"الفارق عن أقل سعر متوفر دون توصيل خلال 72 ساعة.":"Écart au prix disponible le plus bas, hors livraison. Relevés des dernières 72 h."}</p>
        {attention.map(({p,gap,clicks:n})=><Link key={p.id} href={lp(lang,"/espace-para/produit/"+p.slug)+q} className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-paper p-3 text-sm"><span dir="auto">{p.title}</span><strong className="shrink-0"><bdi>+{fmt(gap)} DT</bdi><span className="block text-xs text-ink-soft">{n} {pt.clicks}</span></strong></Link>)}
      </section>}
      {clicks.top.length ? (
        <section className="rounded-lg border border-line p-4">
          <h3 className="mb-2 font-semibold">{pt.topClicked}</h3>
          <ul className="divide-y divide-line text-sm">
            {clicks.top.map((row) => {
              const p = getProductById(row.id);
              const offer = p?.offers.find(o=>o.shop===shop.id);
              const difference = offer?.inStock && p?.minPrice ? offer.price-p.minPrice : 0;
              return (
                <li key={row.id} className="flex items-center justify-between gap-3 py-2">
                  {p ? (
                    <Link href={lp(lang, `/espace-para/produit/${p.slug}`)} className="line-clamp-1 hover:text-brand" dir="auto">
                      {row.title}
                    </Link>
                  ) : (
                    <span className="line-clamp-1">{row.title}</span>
                  )}
                  <span className="shrink-0 text-ink-soft num">
                    {row.n} {pt.clicks}
                    {difference > 0 && <span className="block text-xs text-deal">{lang==="ar"?"فوق أقل سعر":"Au-dessus du minimum"} · +{fmt(difference)} DT</span>}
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
