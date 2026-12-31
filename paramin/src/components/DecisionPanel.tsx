"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import PriceRuler from "./PriceRuler";

export type Choice = { shop: string; name: string; price: number; note: string; checked: string };

const dt = (n: number) => n.toFixed(3).replace(".", ",");

export default function DecisionPanel({ product, base, plain, delivered, ar }: { product: string; base: string; plain: Choice[]; delivered: Choice[]; ar: boolean }) {
  const [mode, setMode] = useState<"plain" | "delivered">("plain");
  const [index, setIndex] = useState(0);
  const list = mode === "plain" ? plain : delivered;
  const now = list[Math.min(index, list.length - 1)];
  const cur = ar ? "د.ت" : "DT";
  const modes = [
    { id: "plain", label: ar ? "دون التوصيل" : "Hors livraison", best: plain[0] },
    { id: "delivered", label: ar ? "مع التوصيل" : "Livraison comprise", best: delivered[0] },
  ] as const;

  return (
    <div>
      {delivered.length > 0 && (
        <div role="group" aria-label={ar ? "طريقة المقارنة" : "Façon de comparer"} className="grid grid-cols-2 border-2 border-ink">
          {modes.map(({ id, label, best }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => { setMode(id); setIndex(0); }}
              className="group px-3 py-2.5 text-start hover:bg-mist aria-pressed:bg-ink aria-pressed:text-paper sm:px-4">
              <span className="block text-[13px] leading-tight sm:text-sm">{label}</span>
              <span className="mt-0.5 block font-bold leading-tight">{ar ? "من" : "dès"} <bdi className="num">{dt(best.price)} {cur}</bdi></span>
            </button>
          ))}
        </div>
      )}
      <div className={delivered.length > 0 ? "mt-5" : ""}>
        <PriceRuler key={mode} offers={list} ar={ar} big onPick={setIndex} />
      </div>
      {mode === "delivered" && delivered.length < plain.length && (
        <p className="mt-2 text-sm text-ink-soft">{ar ? `${delivered.length} من ${plain.length} متاجر تعلن مصاريف التوصيل.` : `${delivered.length} paras sur ${plain.length} publient leurs frais de livraison.`}</p>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="min-h-[2.9rem] min-w-0 text-sm text-ink-soft" aria-live="polite">
          <span className="block text-[15px] text-ink">{now.note}</span>
          <Link prefetch={false} href={base + now.shop} className="underline underline-offset-4 hover:text-ink"><bdi>{now.name}</bdi></Link> · {now.checked}
        </p>
        <a href={`/go/${product}/${now.shop}`} rel="nofollow sponsored noopener" target="_blank" className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-lg font-bold text-paper hover:bg-brand-deep sm:w-auto">
          <span>{ar ? "شوف عند" : "Voir chez"} <bdi>{now.name}</bdi></span> <ExternalLink aria-hidden className="size-4 shrink-0" />
        </a>
      </div>
    </div>
  );
}
