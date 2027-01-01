"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useState } from "react";

export type Choice = { shop: string; name: string; price: number; note: string; checked: string };

const dt = (n: number) => n.toFixed(3).replace(".", ",");

export default function DecisionPanel({ product, base, plain, delivered, ar }: { product: string; base: string; plain: Choice[]; delivered: Choice[]; ar: boolean }) {
  const [mode, setMode] = useState<"plain" | "delivered">("plain");
  const list = mode === "plain" ? plain : delivered;
  const best = list[0];
  const last = list[list.length - 1];
  const middle = list.length % 2 ? list[(list.length - 1) / 2].price : (list[list.length / 2 - 1].price + list[list.length / 2].price) / 2;
  const cur = ar ? "د.ت" : "DT";
  const modes = [
    { id: "plain", label: ar ? "دون التوصيل" : "Hors livraison" },
    { id: "delivered", label: ar ? "مع التوصيل" : "Livraison comprise" },
  ] as const;
  const cells = [
    { key: "min", label: ar ? "الأرخص" : "Le moins cher", price: best.price, sub: best.name },
    ...(list.length > 2 ? [{ key: "mid", label: ar ? "السعر الأوسط" : "Prix médian", price: middle, sub: ar ? `${list.length} متاجر` : `${list.length} paras` }] : []),
    ...(list.length > 1 ? [{ key: "max", label: ar ? "الأغلى" : "Le plus cher", price: last.price, sub: last.name }] : []),
  ];

  return (
    <div>
      {delivered.length > 0 && (
        <div role="group" aria-label={ar ? "طريقة المقارنة" : "Façon de comparer"} className="mb-3 flex flex-wrap gap-2">
          {modes.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}
              className="min-h-11 rounded-full border border-line px-4 text-[15px] font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {label}
            </button>
          ))}
        </div>
      )}
      <dl aria-live="polite" className="grid auto-cols-fr grid-flow-col overflow-hidden rounded-xl border border-line">
        {cells.map((c, i) => (
          <div key={c.key} className={`min-w-0 px-2.5 py-3 sm:px-5 sm:py-4 ${i ? "border-s border-line" : "bg-brand-tint"}`}>
            <dt className="text-[13px] text-ink-soft">{c.label}</dt>
            <dd>
              <bdi className={`num block whitespace-nowrap rtl:text-right text-[clamp(1rem,4.4vw,1.75rem)] font-extrabold leading-tight tracking-tight ${i ? "" : "text-brand-deep"}`}>{dt(c.price)} {cur}</bdi>
              <span className="block truncate text-[13px] text-ink-soft">{c.sub}</span>
            </dd>
          </div>
        ))}
      </dl>
      {mode === "delivered" && delivered.length < plain.length && (
        <p className="mt-2 text-sm text-ink-soft">{ar ? `${delivered.length} من ${plain.length} متاجر تعلن مصاريف التوصيل.` : `${delivered.length} paras sur ${plain.length} publient leurs frais de livraison.`}</p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={`/go/${product}/${best.shop}`} rel="nofollow sponsored noopener" target="_blank" className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-lg font-bold text-paper hover:bg-brand-deep sm:w-auto">
          <span>{ar ? "شوف عند" : "Voir chez"} <bdi>{best.name}</bdi></span> <ExternalLink aria-hidden className="size-4 shrink-0" />
        </a>
        <p className="min-w-0 text-sm text-ink-soft">
          <span className="block text-ink">{best.note}</span>
          <Link prefetch={false} href={base + best.shop} className="underline underline-offset-4 hover:text-ink"><bdi>{best.name}</bdi></Link> · {best.checked}
        </p>
      </div>
    </div>
  );
}
