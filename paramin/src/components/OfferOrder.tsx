"use client";

import { Children, createContext, useContext, useState, type ReactNode } from "react";

const Order = createContext<number[] | null>(null);

export function OfferOrder({ totals, labels, children }: {
  totals: (number | null)[];
  labels: { price: string; total: string; help: string };
  children: ReactNode;
}) {
  const [delivered, setDelivered] = useState(false);
  const indices = delivered ? totals.map((_, i) => i).sort((a, b) =>
    (totals[a] ?? Infinity) - (totals[b] ?? Infinity) || a - b
  ) : null;

  return (
    <Order.Provider value={indices}>
      {totals.length > 1 && totals.some(value => value != null) && <div className="my-4">
        <div className="grid max-w-xl grid-cols-2 gap-1 rounded-2xl bg-mist p-1">
          {[false, true].map(total => (
            <button key={String(total)} type="button" aria-pressed={total === delivered}
              className="rounded-xl px-2 py-3 text-sm font-semibold aria-pressed:bg-brand aria-pressed:text-paper"
              onClick={() => setDelivered(total)}>
              {total ? labels.total : labels.price}
            </button>
          ))}
        </div>
        {delivered && <p className="mt-2 text-sm text-ink-soft">{labels.help}</p>}
      </div>}
      {children}
    </Order.Provider>
  );
}

export function OrderedRows({ children }: { children: ReactNode }) {
  const indices = useContext(Order);
  const rows = Children.toArray(children);
  return indices ? indices.map(i => rows[i]) : rows;
}
