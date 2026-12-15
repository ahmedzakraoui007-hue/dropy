"use client";
import {useState} from "react";

export default function MarginTool({ar}:{ar:boolean}){
  const [values,set]=useState(["","","0"]);
  const [price,cost,fees]=values.map(Number);
  const valid=values.every(v=>v!==""&&Number.isFinite(+v)&&+v>=0)&&price>0;
  const margin=price-cost-fees;
  const labels=ar?["سعر البيع","سعر الشراء","مصاريف الوحدة"]:["Prix de vente","Coût d’achat","Frais par unité"];
  return <section className="rounded-2xl border border-line p-5">
    <h2 className="font-semibold">{ar?"محاكاة الربح للوحدة":"Simuler la marge par unité"}</h2>
    <p className="my-2 text-sm text-ink-soft">{ar?"بالدينار دون الأداءات. الحساب محلي ولا تُحفظ الأرقام.":"Montants en DT hors taxes. Calcul local, sans enregistrement."}</p>
    <div className="grid gap-3 sm:grid-cols-3">
      {labels.map((label,i)=><label key={i} className="text-sm">{label}
        <input type="number" min="0" step="0.001" value={values[i]} onChange={e=>set(values.map((v,k)=>i===k?e.target.value:v))} className="mt-1 block w-full rounded-lg border border-line p-3"/>
      </label>)}
    </div>
    <output className="mt-3 block font-semibold">{valid?<>{ar?"الهامش بعد المصاريف":"Marge après frais"} <b dir="ltr">{margin.toFixed(3)} DT · {(100*margin/price).toFixed(1)} %</b> · {ar?"سعر التعادل":"Prix d’équilibre"} <b dir="ltr">{(cost+fees).toFixed(3)} DT</b></>:ar?"أدخل الأسعار والمصاريف":"Renseignez vos prix et frais"}</output>
  </section>;
}
