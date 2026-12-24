"use client";

import { useActionState } from "react";
import { BellRing } from "lucide-react";
import { addAlert, type AlertState } from "@/lib/alert-actions";

export type StockLabels = {
  title: string;
  sub: string;
  product: string;
  email: string;
  btn: string;
  sending: string;
  ok: string;
  err: string;
  tooMany: string;
  fail: string;
  consent: string;
};

export default function StockAlertForm({ products, lang, labels }: { products: { id: string; title: string }[]; lang: string; labels: StockLabels }) {
  const [state, action, pending] = useActionState<AlertState, FormData>(addAlert, { status: "idle" });
  if (state.status === "ok")
    return (
      <p role="status" id="stock-alert" className="mt-4 max-w-4xl rounded-lg border border-brand/40 bg-brand-tint p-4 text-sm">
        {labels.ok}
      </p>
    );
  const field = "min-h-11 w-full min-w-0 rounded-md border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <form id="stock-alert" action={action} className="mt-4 max-w-4xl scroll-mt-28 rounded-lg border border-line bg-paper p-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <BellRing className="h-5 w-5 text-brand" aria-hidden />
        {labels.title}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{labels.sub}</p>
      <input type="hidden" name="lang" value={lang} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="mt-3 flex flex-col gap-2 md:flex-row">
        {products.length > 1 ? (
          <select name="product" aria-label={labels.product} className={field}>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        ) : (
          <input type="hidden" name="product" value={products[0]?.id ?? ""} />
        )}
        <input name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" placeholder={labels.email} aria-label={labels.email} className={field} />
        <button disabled={pending} className="min-h-11 shrink-0 rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 disabled:opacity-60">
          {pending ? labels.sending : labels.btn}
        </button>
      </div>
      {state.status !== "idle" ? (
        <p role="alert" className="mt-2 text-sm text-deal">
          {state.status === "bad_email" ? labels.err : state.status === "too_many" ? labels.tooMany : labels.fail}
        </p>
      ) : null}
      <p className="mt-2 text-xs text-ink-soft">{labels.consent}</p>
    </form>
  );
}
