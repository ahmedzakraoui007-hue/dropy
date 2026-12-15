"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { Minus, Plus, Share2 } from "lucide-react";
import { serializeFavs, MAX_QUANTITY } from "@/lib/fav";
import { readFavs, writeFavs } from "@/lib/fav-client";

type Item = { id: string; title: string; quantity: number; url: string };

export default function BasketTools({ items, labels }: {
  items: Item[];
  labels: { updating: string; edit: string; share: string; copied: string; decrease: string; increase: string };
}) {
  const [ready, setReady] = useState(false);
  const [pending, start] = useTransition();
  const [visible, show] = useOptimistic(items, (current, next: { id: string; quantity: number }) =>
    current.map(item => item.id === next.id ? { ...item, quantity: next.quantity } : item));
  useEffect(() => { setReady(true); }, []);
  const [fallback, setFallback] = useState("");
  const [copied, setCopied] = useState(false);

  function change(id: string, delta: number) {
    setFallback("");
    setCopied(false);
    const list = readFavs();
    const current = list.find(item => item.id === id);
    if (!current) return;
    const quantity = Math.max(1, Math.min(MAX_QUANTITY, (current.quantity ?? 1) + delta));
    start(() => {
      show({ id, quantity });
      writeFavs(list.map(item => item.id === id ? { ...item, quantity } : item));
    });
  }

  const fragment = "#liste=" + serializeFavs(visible.map(({id,quantity})=>({id,quantity,price:null})));
  const sharedUrl = ready ? location.origin + location.pathname + fragment : "";

  async function share() {
    setCopied(false);
    setFallback("");
    const text = sharedUrl;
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
        <summary className="cursor-pointer py-3 font-medium">{labels.edit} · {visible.reduce((n, item) => n + item.quantity, 0)}</summary>
        {visible.map(item => (
          <div key={item.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
            <span className="min-w-0 break-words text-sm" dir="auto">{item.title}</span>
            <div dir="ltr" className="flex shrink-0 items-center gap-1">
              <button type="button" disabled={!ready || item.quantity <= 1} aria-label={labels.decrease + " " + item.title} onClick={() => change(item.id, -1)} className="grid size-11 place-items-center rounded-xl bg-mist disabled:opacity-40"><Minus size={18} /></button>
              <output className="min-w-6 text-center font-semibold">{item.quantity}</output>
              <button type="button" disabled={!ready || item.quantity >= MAX_QUANTITY} aria-label={labels.increase + " " + item.title} onClick={() => change(item.id, 1)} className="grid size-11 place-items-center rounded-xl bg-brand-tint text-brand-deep disabled:opacity-40"><Plus size={18} /></button>
            </div>
          </div>
        ))}
      </details>
      <span role="status" className="text-xs text-ink-soft">{pending ? labels.updating : ""}</span>
      <button type="button" disabled={!ready} onClick={share} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand"><Share2 size={16} />{copied ? labels.copied : labels.share}</button>
      {ready && !pending && <a className="ms-4 inline-flex min-h-11 items-center rounded-xl bg-brand-tint px-3 text-sm font-semibold text-brand-deep" href={"https://wa.me/?text=" + encodeURIComponent(sharedUrl)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
      {fallback && <textarea readOnly aria-label={labels.share} className="w-full rounded-xl border p-3" value={fallback} onFocus={event => event.target.select()} />}
    </div>
  );
}
