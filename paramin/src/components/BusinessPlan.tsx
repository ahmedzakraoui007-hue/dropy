"use client";
import {useState} from "react";
import {forecast} from "@/lib/business";

export default function BusinessPlan({ar,stores}:{ar:boolean;stores:number}){
  const t=(fr:string,arabic:string)=>ar?arabic:fr;
  const [fields,set]=useState(["12","490","5","850","150","1000","3000","30000"]);
  const labels=ar?["متاجر مشتركة","الاشتراك السنوي","عقود العلامات","قيمة العقد شهرياً","كلفة خدمة العقد شهرياً","مصاريف شهرية أخرى","أجرك الشهري","الفائض السنوي المطلوب"]:["Boutiques payantes","Abonnement annuel","Contrats marques","Prix mensuel par contrat","Coût mensuel par contrat","Autres frais mensuels","Ta rémunération mensuelle","Excédent annuel visé"];
  const {turnover,costs,balance,extra}=forecast(fields.map(Number));
  const valid=fields.every((s,i)=>s!=="" && Number(s)>=0 && Number(s)<=10000000 && (![0,2].includes(i)||Number.isInteger(Number(s))));
  return <details className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-line">
    <summary className="cursor-pointer font-bold text-brand-deep">{t("Rentabilité annuelle · simulateur","محاكاة الربحية السنوية")}</summary>
    <p className="my-3 text-sm">{t("Hypothèses en DT sur 12 mois complets, hors impôts et commissions. Inclus les frais de vente, de support et d’acquisition dans tes coûts. Les valeurs initiales sont fictives et restent dans cet onglet.","فرضيات بالدينار لسنة كاملة قبل الضرائب ودون عمولات. أدرج مصاريف البيع والدعم والتسويق. القيم افتراضية ومؤقتة.")} {stores} {t("boutiques au catalogue","متجراً في الدليل")}</p>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{labels.map((label,i)=><label key={i} className="text-sm">{label}<input type="number" step={i===0||i===2?1:"any"} min={0} max={10000000} className="mt-1 block w-full rounded-lg border border-line p-2" value={fields[i]} onChange={e=>set(fields.map((v,k)=>i===k?e.target.value:v))}/></label>)}</div>
    <div aria-live="polite" className="mt-4 rounded-lg bg-mist p-4">{valid?<>{[t("Chiffre d’affaires","رقم المعاملات"),t("Coûts","المصاريف"),t("Solde avant impôts","الرصيد قبل الضرائب")].map((label,i)=><p key={i}>{label} <b dir="ltr">{[turnover,costs,balance][i].toLocaleString(ar?"ar-TN":"fr-FR",{maximumFractionDigits:3})} DT</b></p>)}<p className="mt-2 font-semibold">{extra===null?t("Chaque nouveau contrat coûte autant ou plus qu’il ne rapporte.","تكلفة كل عقد تساوي أو تتجاوز إيراداته."):t("Contrats marques supplémentaires pour atteindre l’objectif","عقود إضافية لتحقيق الهدف")+" · "+extra}</p></>:t("Vérifie les montants et les nombres entiers de contrats.","راجع المبالغ وعدد العقود.")}</div>
  </details>;
}
