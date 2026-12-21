"use client";

import { useActionState, useState } from "react";
import { normalizeTarget, validTarget } from "@/lib/customer-input";
import { BellRing } from "lucide-react";
import { addAlert, type AlertState } from "@/lib/alert-actions";

export type Labels = {
  title: string;
  sub: string;
  email: string;
  target: string;
  btn: string;
  ok: string;
  err: string;
  tooMany: string;
  fail: string;
  consent: string;
};

export default function PriceAlertForm({
  product,
  price,
  lang,
  labels,
  inline = false,
  low,
}: {
  price: number;
  product: string;
  lang: string;
  labels: Labels;
  inline?: boolean;
  low?:number;
}) {
  const prefix = inline ? "alert-" + product : "alert";
  const [email, setEmail] = useState("");
  const [value, setValue] = useState("");
  const ar = lang === "ar";
  const threshold = Number(normalizeTarget(value));
  const [state, action, pending] = useActionState<AlertState, FormData>(
    addAlert,
    { status: "idle" },
  );
  if (state.status === "ok")
    return (
      <p role="status" id={inline ? prefix : "price-alert"} className="mt-8 max-w-4xl rounded-lg border border-brand/40 bg-brand-tint p-4 text-sm">
        {labels.ok}
      </p>
    );
  return (
    <form
      id={inline ? prefix : "price-alert"}
      action={action}
      className="scroll-mt-28 mt-8 max-w-4xl rounded-lg border border-line p-4"
    >
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <BellRing className="h-5 w-5 text-brand" />
        {labels.title}
      </h2>
      <p className="mt-1 text-sm text-ink-soft">{labels.sub}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {low!=null && low>0 && low<price && <button id="low-target" type="button" aria-pressed={value===low.toFixed(3)} onClick={()=>setValue(low.toFixed(3))} className="scroll-mt-40 min-h-11 rounded-xl border border-brand px-3 text-sm text-brand-deep aria-pressed:bg-brand-tint">
          {ar?"أدنى سعر في 30 يوم":"Plus bas sur 30 jours"} · <bdi>{low.toFixed(3)} {ar?"د.ت":"DT"}</bdi>
        </button>}
        {[0, 5, 10].map((pct) => {
          const v = pct
            ? (Math.floor(Math.round(price * 1000) * (100 - pct) / 100) / 1000).toFixed(3)
            : "";
          return (
            <button
              key={pct}
              type="button"
              aria-pressed={value === v}
              onClick={() => setValue(v)}
              className="min-h-11 rounded-xl border border-line px-3 text-sm aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-deep"
            >
              {pct ? (
                <bdi>
                  −{pct}% · {v} {ar ? "د.ت" : "DT"}
                </bdi>
              ) : ar ? (
                "أول انخفاض من 1٪"
              ) : (
                "Dès −1 %"
              )}
            </button>
          );
        })}
      </div>
      <input type="hidden" name="product" value={product} />
      <input type="hidden" name="lang" value={lang} />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <div className="mt-3 flex flex-col gap-2 md:flex-row md:flex-wrap">
        <label className="sr-only" htmlFor={prefix + "-email"}>
          {labels.email}
        </label>
        <input
          id={prefix + "-email"}
          name="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          maxLength={200}
          autoComplete="email"
          required
          placeholder={labels.email}
          dir="ltr"
          className="min-w-0 flex-1 rounded-md border border-line px-3 py-2 text-sm outline-none focus:border-brand"
        />
        <label className="sr-only" htmlFor={prefix + "-target"}>
          {labels.target}
        </label>
        <input
          id={prefix + "-target"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          name="target"
          inputMode="decimal"
          placeholder={labels.target}
          dir="ltr"
          className="rounded-md border border-line px-3 py-2 text-sm outline-none focus:border-brand min-w-0 md:w-56"
        />
        <button
          disabled={pending}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 disabled:opacity-60"
        >
          {pending ? (ar ? "جارٍ التسجيل…" : "Enregistrement…") : labels.btn}
        </button>
      </div>
      {threshold>0 && validTarget(value,price) && <p role="status" className="mt-2 text-sm font-semibold text-brand-deep">
        {ar?"التوفير إذا وصل السعر لهدفك":"Économie si le prix atteint votre seuil"} · <bdi>{(price-threshold).toFixed(3).replace(".",",")} {ar?"د.ت":"DT"}</bdi>
      </p>}
      {state.status !== "idle" ? (
        <p role="alert" className="mt-2 text-sm text-deal">
          {state.status === "bad_target"
            ? ar
              ? "اختار سوم أقل من السوم الحالي."
              : "Indiquez un prix positif inférieur au prix actuel, avec trois décimales maximum."
            : state.status === "bad_email"
              ? labels.err
              : state.status === "too_many"
                ? labels.tooMany
                : labels.fail}
        </p>
      ) : null}
      <p className="mt-2 text-xs text-ink-soft">{labels.consent}</p>
    </form>
  );
}
