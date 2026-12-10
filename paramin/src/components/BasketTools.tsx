"use client";

import { useState } from "react";
import { Minus, Plus, Share2 } from "lucide-react";
import { MAX_QUANTITY } from "@/lib/fav";
import { readFavs, writeFavs } from "@/lib/fav-client";

type Item = { id: string; title: string; quantity: number; url: string };

export default function BasketTools({ items, labels }: {
  items: Item[];
  labels: { edit: string; share: string; copied: string; decrease: string; increase: string };
}) {
  const [fallback, setFallback] = useState("");
  const [copied, setCopied] = useState(false);

  function change(id: string, delta: number) {
    setFallback("");
    setCopied(false);
    writeFavs(readFavs().map(item => item.id === id
      ? { ...item, quantity: Math.max(1, Math.min(MAX_QUANTITY, (item.quantity ?? 1) + delta)) }
      : item));
  }

  async function share() {
    const text = items.map(item => item.quantity + " × " + item.title + "\n" + item.url).join("\n\n");
    try {
      if (navigator.share) await navigator.share({ title: "Paramini", text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFallback(text);
    }
  }

  return (
    <div className="mt-3">
      <details className="rounded-xl border border-line px-3">
        <summary className="cursor-pointer py-3 font-medium">{labels.edit} · {items.reduce((n, item) => n + item.quantity, 0)}</summary>
        {items.map(item => (
          <div key={item.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
            <span className="min-w-0 break-words text-sm" dir="auto">{item.title}</span>
            <div dir="ltr" className="flex shrink-0 items-center gap-1">
              <button type="button" disabled={item.quantity <= 1} aria-label={labels.decrease + " " + item.title} onClick={() => change(item.id, -1)} className="grid size-11 place-items-center rounded-xl bg-mist disabled:opacity-40"><Minus size={18} /></button>
              <output className="min-w-6 text-center font-semibold">{item.quantity}</output>
              <button type="button" disabled={item.quantity >= MAX_QUANTITY} aria-label={labels.increase + " " + item.title} onClick={() => change(item.id, 1)} className="grid size-11 place-items-center rounded-xl bg-brand-tint text-brand-deep disabled:opacity-40"><Plus size={18} /></button>
            </div>
          </div>
        ))}
      </details>
      <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand"><Share2 size={16} />{copied ? labels.copied : labels.share}</button>
      {fallback && <textarea readOnly aria-label={labels.share} className="w-full rounded-xl border p-3" value={fallback} onFocus={event => event.target.select()} />}
    </div>
  );
}
