import { fmt } from "@/lib/catalog";
import { fmtDate, type Dict } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

export default function PriceHistory({ series, low30, high30, since, now, t, lang }: { series: [string, number][]; low30: [string, number] | null; high30: [string, number] | null; since: string | null; now: number | null; t: Dict; lang: Lang }) {
  if (now == null) return null;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
  const pts: [string, number][] = series.length ? [...series, ...(series[series.length - 1][0] < today ? [[today, now] as [string, number]] : [])] : [];
  const changes = new Set(pts.map((x) => x[1])).size;
  const W = 600, H = 140, P = 6;
  let chart = null;
  if (pts.length >= 2 && changes >= 2) {
    const t0 = new Date(pts[0][0]).getTime();
    const t1 = new Date(pts[pts.length - 1][0]).getTime() || t0 + 1;
    const vals = pts.map((x) => x[1]);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.15 || hi * 0.05 || 1;
    const x = (d: string) => P + ((new Date(d).getTime() - t0) / Math.max(1, t1 - t0)) * (W - 2 * P);
    const y = (v: number) => H - P - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * (H - 2 * P);
    let d = `M${x(pts[0][0]).toFixed(1)},${y(pts[0][1]).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) d += ` H${x(pts[i][0]).toFixed(1)} V${y(pts[i][1]).toFixed(1)}`;
    chart = (
      <div dir="ltr" className="mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full" preserveAspectRatio="none" role="img" aria-label={t.histTitle}>
          <line x1={P} x2={W - P} y1={y(lo)} y2={y(lo)} className="stroke-brand/30" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          <path d={d} fill="none" className="stroke-brand" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flex justify-between text-xs text-ink-soft num">
          <span>{fmtDate(pts[0][0], lang)}</span>
          <span>{fmtDate(pts[pts.length - 1][0], lang)}</span>
        </div>
      </div>
    );
  }
  return (
    <section className="mt-8 max-w-4xl rounded-lg border border-line p-4">
      <h2 className="text-lg font-semibold">{t.histTitle}</h2>
      {chart && low30 && (
        <p className="mt-3 rounded-xl bg-brand-tint p-3 text-sm font-semibold text-brand-deep">
          {now <= low30[1]
            ? (lang === "ar" ? "السعر الحالي هو الأدنى المسجّل خلال آخر 30 يوماً." : "Prix actuel au plus bas des relevés des 30 derniers jours.")
            : (lang === "ar" ? "فوق أدنى سعر مسجّل خلال 30 يوماً بمقدار " : "Écart avec le plus bas relevé sur 30 jours · +") + fmt(now - low30[1]) + (lang === "ar" ? " د.ت" : " DT")}
        </p>
      )}
      <dl className="mt-2 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-ink-soft">{t.histToday}</dt>
          <dd className="text-lg font-semibold text-brand num">{fmt(now)} DT</dd>
        </div>
        {chart && low30 ? (
          <div>
            <dt className="text-xs text-ink-soft">{t.histLow30}</dt>
            <dd className="text-lg font-semibold num">
              {fmt(Math.min(low30[1], now))} DT <span className="text-xs font-normal text-ink-soft">{low30[1] < now ? fmtDate(low30[0], lang) : t.histTodayShort}</span>
            </dd>
          </div>
        ) : null}
        {chart && high30 ? (
          <div>
            <dt className="text-xs text-ink-soft">{t.histHigh30}</dt>
            <dd className="text-lg font-semibold num">{fmt(Math.max(high30[1], now))} DT</dd>
          </div>
        ) : null}
      </dl>
      {chart || <p className="mt-3 text-sm text-ink-soft">{t.histStart(fmtDate(since || today, lang))}</p>}
    </section>
  );
}
