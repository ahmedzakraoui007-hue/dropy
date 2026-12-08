"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
const fmt = (v: number) => v.toLocaleString("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function PriceSimulator({ mine, others, labels }: { mine: number; others: number[]; labels: { title: string; help: string; first: string; tie: string; rank: string; diff: string } }) {
  const [raw, setRaw] = useState(String(mine).replace(".", ","));
  const v = Number(raw.replace(/[^\d.,]/g, "").replace(",", "."));
  const ok = Number.isFinite(v) && v > 0;
  const sorted = [...others].sort((a, b) => a - b);
  let out = "";
  let top = false;
  if (ok) {
    const below = sorted.filter((p) => p < v - 0.0005).length;
    const tie = sorted.some((p) => Math.abs(p - v) < 0.0005);
    top = below === 0;
    if (below === 0 && !tie) out = fill(labels.first, { gap: sorted.length ? fmt(sorted[0] - v) : "0" });
    else if (below === 0) out = labels.tie;
    else out = fill(labels.rank, { r: below + 1, n: sorted.length + 1, gap: fmt(v - sorted[0]) });
  }
  const delta = ok ? v - mine : 0;
  return (
    <section className="rounded-xl border border-line p-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <Calculator className="h-4 w-4 text-brand" />
        {labels.title}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{labels.help}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 focus-within:border-brand">
          <input value={raw} onChange={(e) => setRaw(e.target.value)} inputMode="decimal" dir="ltr" className="w-24 bg-transparent text-lg font-semibold outline-none num" aria-label={labels.title} />
          <span className="text-sm text-ink-soft">DT</span>
        </label>
        {ok && Math.abs(delta) >= 0.0005 ? <span className={`text-sm font-medium num ${delta < 0 ? "text-brand" : "text-deal"}`}>{fill(labels.diff, { d: `${delta > 0 ? "+" : "−"}${fmt(Math.abs(delta))}` })}</span> : null}
      </div>
      {out ? <p className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium num ${top ? "bg-brand-tint text-brand-deep" : "bg-mist"}`}>{out}</p> : null}
    </section>
  );
}
