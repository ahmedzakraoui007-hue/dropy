"use client";

import { Children, createContext, useContext, useEffect, useState, type ReactNode } from "react";

const Limit = createContext(Infinity);
const Order = createContext<number[] | null>(null);

export function OfferOrder({ totals, labels, children, ar }: {
  ar:boolean;
  totals: (number | null)[];
  labels: { price: string; total: string; help: string };
  children: ReactNode;
}) {
  const [ready,enable]=useState(false);
  useEffect(()=>enable(true),[]);
  const [all,expand]=useState(false);
  const [delivered, setDelivered] = useState(false);
  const indices = delivered ? totals.map((_, i) => i).sort((a, b) =>
    (totals[a] ?? Infinity) - (totals[b] ?? Infinity) || a - b
  ) : null;

  return (
    <Order.Provider value={indices}>
      {totals.length > 1 && totals.some(value => value != null) && <div className="my-4">
        <div className="flex flex-wrap gap-2">
          {[false, true].map(total => (
            <button disabled={!ready} key={String(total)} type="button" aria-pressed={total === delivered}
              className="min-h-11 rounded-full border border-line px-4 text-[15px] font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
              onClick={() => setDelivered(total)}>
              {total ? labels.total : labels.price}
            </button>
          ))}
        </div>
        {delivered && <p className="mt-2 text-sm text-ink-soft">{labels.help}</p>}
      </div>}
      <Limit.Provider value={all||totals.length<=6?Infinity:6}>{children}</Limit.Provider>
      {totals.length>6&&<button disabled={!ready} type="button" className="my-4 w-full rounded-lg border border-ink py-3 font-semibold hover:bg-ink hover:text-paper" aria-expanded={all} onClick={()=>expand(!all)}>{ar?all?"عرض أقل":"عرض كل العروض":all?"Réduire la liste":"Voir toutes les offres"} · {totals.length}</button>}
    </Order.Provider>
  );
}

export function OrderedRows({ children }: { children: ReactNode }) {
  const indices = useContext(Order);
  const rows = Children.toArray(children);
  const ordered=indices?[...indices.map(i=>rows[i]),...rows.slice(indices.length)]:rows;
  return ordered.slice(0,useContext(Limit));
}
