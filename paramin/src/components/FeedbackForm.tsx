"use client";
import { useActionState } from "react";
import { submitFeedback } from "@/lib/feedback";

export default function FeedbackForm({product,ar}:{product:string;ar:boolean}) {
  const [result,action,pending]=useActionState(submitFeedback,"");
  if(result==="saved" || result==="duplicate") return <p role="status" className="mt-3 text-brand-deep">{result==="saved" ? (ar?"شكراً، رأيك في انتظار المراجعة.":"Merci, votre avis est en attente de modération.") : (ar?"رأي مسجّل أو تم بلوغ الحدّ اليومي.":"Avis déjà enregistré ou limite quotidienne atteinte.")}</p>;
  return <details className="mt-2">
    <summary className="cursor-pointer py-3 font-semibold text-brand-deep">{ar?"قيّم المنتج":"Donner mon avis"}</summary>
    <form action={action} className="space-y-3">
      <input name="product" type="hidden" value={product}/>
      <input name="website" hidden autoComplete="off"/>
      <fieldset>
        <legend>{ar?"تقييمك من 5":"Votre note sur 5"}</legend>
        <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
          {[1,2,3,4,5].map(n=><label key={n} className="cursor-pointer">
            <input className="peer sr-only" type="radio" name="stars" value={n} required/>
            <span className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line peer-focus-visible:ring-2 peer-checked:bg-brand peer-checked:text-white">{n} ★</span>
          </label>)}
        </div>
      </fieldset>
      <label className="block">{ar?"أهم معيار":"Ce qui compte le plus pour vous"}
        <select name="reason" className="mt-1 block min-h-11 w-full rounded-xl border border-line bg-paper px-3">
          <option value="other">{ar?"دون تحديد":"Sans précision"}</option>
          <option value="value">{ar?"الجودة والسعر":"Rapport qualité-prix"}</option>
          <option value="use">{ar?"سهولة الاستعمال":"Facilité d’utilisation"}</option>
          <option value="packaging">{ar?"التغليف":"Emballage"}</option>
        </select>
      </label>
      <p className="text-xs text-ink-soft">{ar?"نشر بعد المراجعة. معرّف عشوائي في المتصفح لمنع التكرار.":"Publication après modération. Un identifiant aléatoire dans ce navigateur limite les doublons."}</p>
      <button disabled={pending} className="min-h-11 rounded-xl bg-brand px-5 font-semibold text-white disabled:opacity-60">{ar?"إرسال رأيي":"Envoyer mon avis"}</button>
      {result==="error" && <p role="alert">{ar?"تعذر الإرسال":"Envoi impossible, réessayez."}</p>}
    </form>
  </details>;
}
