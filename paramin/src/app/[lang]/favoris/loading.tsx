"use client";

import { useParams } from "next/navigation";

export default function LoadingBasket() {
  const ar = useParams<{ lang: string }>().lang === "ar";
  return (
    <section role="status" className="mx-auto max-w-7xl px-4 py-5">
      <p className="py-3 text-lg font-semibold text-brand-deep">{ar ? "نفتحو في السلّة…" : "Ouverture du panier…"}</p>
      <div aria-hidden className="mt-4 space-y-3 rounded-3xl bg-brand-tint p-4 motion-safe:animate-pulse">
        <div className="h-6 w-48 max-w-full rounded-lg bg-paper" />
        <div className="h-12 w-72 max-w-full rounded-xl bg-paper" />
      </div>
    </section>
  );
}
