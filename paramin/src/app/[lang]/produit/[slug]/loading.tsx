"use client";

import { useParams } from "next/navigation";

export default function LoadingProduct() {
  const ar = useParams<{ lang: string }>().lang === "ar";
  return (
    <section aria-busy="true" role="status" className="mx-auto max-w-6xl px-4 py-8">
      <p className="mb-5 text-sm font-semibold text-brand-deep">{ar ? "جاري فتح المنتج…" : "Ouverture de la fiche…"}</p>
      <div aria-hidden className="grid gap-6 motion-safe:animate-pulse md:grid-cols-[1fr_1.4fr]">
        <div className="aspect-[4/3] max-h-80 rounded-2xl bg-mist" />
        <div className="space-y-4 py-4">
          <div className="h-5 w-32 rounded bg-mist" />
          <div className="h-9 max-w-md rounded-lg bg-mist" />
          <div className="h-12 max-w-xs rounded-xl bg-brand-tint" />
        </div>
      </div>
    </section>
  );
}
