"use client";
import {useState} from "react";
import {estimateBalance,type cashSummary} from "@/lib/commercial-metrics";

export default function CashPanel({ar,month,summary}:{ar:boolean;month:string;summary:ReturnType<typeof cashSummary>}){
  const [cost,setCost]=useState("");
  const balance=estimateBalance(summary.current,cost);
  const t=(fr:string,arabic:string)=>ar?arabic:fr;
  const money=(n:number)=>n.toFixed(3).replace(".",",")+t(" DT"," د.ت");
  return <section className="rounded-2xl border border-line p-4">
    <h2 className="text-lg font-semibold">{t("Trésorerie des abonnements","سيولة الاشتراكات")} · <bdi>{month}</bdi></h2>
    <dl className="my-3 grid gap-2 sm:grid-cols-3">
      {[t("Encaissé ce mois","مقبوضات الشهر"),t("Mois précédent complet","الشهر السابق كاملاً"),t("En attente de validation","في انتظار التأكيد")].map((label,i)=><div key={label} className="rounded-xl bg-brand-tint p-3">
        <dt className="text-sm">{label}</dt><dd className="text-lg font-bold text-brand-deep"><bdi>{money([summary.current,summary.prior,summary.pending][i])}</bdi></dd>
      </div>)}
    </dl>
    {!summary.paid&&<p className="text-sm">{t("Aucun virement confirmé ce mois.","لم يُسجّل تحويل مؤكد هذا الشهر.")}</p>}
    <label className="mt-3 block text-sm font-semibold">{t("Dépenses du mois en DT","مصاريف الشهر بالدينار")}
      <input inputMode="decimal" placeholder="0,000" dir="ltr" className="mt-1 block min-h-11 w-full rounded-xl border border-line px-3 sm:max-w-xs" value={cost} onChange={e=>setCost(e.target.value)} />
    </label>
    <p aria-live="polite" className="mt-2 font-semibold">{balance!=null?<>{t("Solde estimé","الرصيد التقديري")} · <bdi>{money(balance)}</bdi></>:cost?t("Vérifiez le montant","تثبّت من المبلغ"):""}</p>
    <p className="mt-2 text-xs text-ink-soft">{t("Virements confirmés moins dépenses saisies. Simulation locale non enregistrée, hors contrats CRM et commissions. Le solde ne mesure pas le bénéfice comptable.","التحويلات المؤكدة ناقص المصاريف المدخلة. محاكاة محلية لا تُحفظ ولا تشمل العقود والعمولات. الرصيد لا يمثّل الربح المحاسبي.")}</p>
  </section>
}
