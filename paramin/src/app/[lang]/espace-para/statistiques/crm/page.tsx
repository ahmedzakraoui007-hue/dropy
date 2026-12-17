import CashPanel from "@/components/CashPanel";
import {cashSummary} from "@/lib/commercial-metrics";
import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {supabaseServer} from "@/lib/supabase";
import {commercialAction} from "@/lib/commercial-actions";
import {lp,type Lang} from "@/lib/site";
import {getShop,fmt} from "@/lib/catalog";

export const dynamic="force-dynamic";
export const metadata={title:"Paramini CRM",robots:{index:false,follow:false}};
type Lead={id:string;company:string;contact:string;source:string;notes:string;stage:string;monthly:number;follow_up:string|null;updated_at:string};
export default async function CRM({params,searchParams}:{params:Promise<{lang:Lang}>;searchParams:Promise<{saved?:string;q?:string;stage?:string}>}){
 const {lang}=await params,ar=lang==="ar",sp=await searchParams;
 const t=(fr:string,a:string)=>ar?a:fr;
 const db=await supabaseServer();
 if(!(await db.auth.getUser()).data.user)redirect(lp(lang,"/espace-para/connexion"));
 if((await db.rpc("is_admin")).data!==true)notFound();
 const [crm,bills]=await Promise.all([db.from("paramin_crm").select("*").order("follow_up",{nullsFirst:false}).order("company"),db.from("paramin_renewals").select("id,shop,state,amount,requested_at,processed_at,expires").order("requested_at",{ascending:false})]);
 if(crm.error||bills.error)return <p role="alert">{t("Données indisponibles","البيانات غير متوفرة")}</p>;
 const rows=crm.data as Lead[];
 const stages:Record<string,string>={new:t("À contacter","جديد"),contact:t("En discussion","قيد التفاوض"),pilot:t("Pilote","تجربة"),won:t("Signé","عقد موقّع"),lost:t("Clos","مغلق")};
 const today=new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Tunis"});
 const due=(x:Lead)=>!!x.follow_up&&x.follow_up<=today&&x.stage!=="lost";
 const pending=bills.data.filter(b=>b.state==="pending");
 const input="mt-1 block w-full min-w-0 rounded-lg border border-line bg-white p-2.5";
 const button="rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white";
 const hidden=<input type="hidden" name="lang" value={lang}/>;
 const editor=(x?:Lead)=><form className="grid gap-3 pt-4 text-sm sm:grid-cols-2" action={commercialAction}>
 {hidden}<input type="hidden" name="id" value={x?.id??""}/><input type="hidden" name="version" value={x?.updated_at??""}/>
 <label>{t("Entreprise","المؤسسة")}<input className={input} required name="company" maxLength={160} defaultValue={x?.company}/></label>
 <label>{t("Email ou téléphone professionnel","البريد أو الهاتف المهني")}<input className={input} name="contact" maxLength={300} defaultValue={x?.contact}/></label>
 <label>{t("Étape","المرحلة")}<select className={input} name="stage" defaultValue={x?.stage}>{Object.entries(stages).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 <label>{t("Prochaine relance","المتابعة القادمة")}<input className={input} type="date" name="follow_up" defaultValue={x?.follow_up??""}/></label>
 <label>{t("Valeur mensuelle en DT","القيمة الشهرية بالدينار")}<input className={input} name="monthly" type="number" step="0.001" min={0} required defaultValue={x?.monthly??0}/></label>
 <label>{t("Source publique","المصدر العام")}<input className={input} name="source" type="url" maxLength={500} defaultValue={x?.source}/></label>
 <label className="sm:col-span-2">{t("Notes commerciales","ملاحظات تجارية")}<textarea className={input} name="notes" maxLength={3000} defaultValue={x?.notes}/></label>
 <button className={button} name="action" value="crm">{t("Enregistrer","حفظ")}</button>
 </form>;
 return <div className="mx-auto max-w-5xl space-y-5 px-4 py-8">
 <Link href={lp(lang,"/espace-para/statistiques")} className="text-brand underline">{t("Tableau de bord","لوحة التحكم")}</Link>
 <h1 className="text-3xl font-bold">{t("Suivi commercial","المتابعة التجارية")}</h1>
 {sp.saved&&<p role="status">{sp.saved==="1"?t("Enregistré","تم الحفظ"):t("Échec. Actualisez la page et vérifiez les données.","تعذر الحفظ. حدّث الصفحة وراجع البيانات.")}</p>}
 <section className="grid gap-3 rounded-2xl bg-[#103f35] p-5 text-white sm:grid-cols-3">
 {[t("Relances dues","متابعات مستحقة"),t("Contrats signés par mois","قيمة العقود الشهرية"),t("Virements à vérifier","تحويلات تنتظر التأكيد")].map((s,i)=><div key={i}>{s}<b className="block text-2xl">{[rows.filter(due).length,fmt(rows.filter(x=>x.stage==="won").reduce((n,x)=>n+Number(x.monthly),0))+" DT",pending.length][i]}</b></div>)}
 </section>
 <CashPanel ar={ar} month={today.slice(0,7)} summary={cashSummary(bills.data,today)}/>
 <h2 className="text-xl font-semibold">{t("Abonnements","الاشتراكات")}</h2>
 {!pending.length&&<p>{t("Aucun virement en attente","لا تحويلات معلقة")}</p>}
 {pending.map(b=><details key={b.id} className="rounded-xl border border-line p-4">
 <summary className="cursor-pointer font-semibold">{getShop(b.shop)?.name??b.shop} · {fmt(Number(b.amount))} DT · {b.requested_at.slice(0,10)}</summary>
 <p className="my-3 break-all">{b.id}</p>
 <form className="space-y-3" action={commercialAction}>{hidden}<input type="hidden" name="id" value={b.id}/>
 <label>{t("Référence bancaire unique","المرجع البنكي")}<input className={input} required minLength={4} maxLength={100} name="receipt"/></label>
 <label>{t("Montant reçu en DT","المبلغ المستلم")}<input className={input} required type="number" min="0.001" step="0.001" name="amount"/></label>
 <label className="block"><input type="checkbox" required name="confirm" value="yes"/> {t("J’ai vérifié le crédit sur le compte bancaire","تأكدت من وصول التحويل")}</label>
 <button className={button} name="action" value="paid">{t("Valider et activer un an","تأكيد وتفعيل سنة")}</button></form>
 <form action={commercialAction} className="mt-5">{hidden}<input type="hidden" name="id" value={b.id}/><label><input type="checkbox" required name="confirm" value="yes"/> {t("Demande à annuler","تأكيد الإلغاء")}</label> <button name="action" value="cancelled" className="p-2 text-deal underline">{t("Annuler la demande","إلغاء الطلب")}</button></form>
 </details>)}
 <details><summary className="cursor-pointer">{t("Historique des demandes","سجل الطلبات")}</summary>{bills.data.filter(b=>b.state!=="pending").map(b=><p key={b.id} className="break-all py-2">{b.shop} · {b.id} · {b.state==="paid"?t("Payé","مدفوع"):t("Annulé","ملغى")} · {b.amount} DT {b.expires}</p>)}</details>
 <details className="rounded-xl bg-brand-tint p-4"><summary className="cursor-pointer font-semibold text-brand-deep">{t("Ajouter un prospect","إضافة عميل محتمل")}</summary>{editor()}</details>
 <form className="flex flex-wrap gap-2"><input aria-label={t("Rechercher","بحث")} name="q" className="min-w-0 rounded-lg border border-line p-2" defaultValue={sp.q} placeholder={t("Nom ou marque","الاسم أو العلامة")}/><select className="rounded-lg border border-line p-2" name="stage" aria-label={t("Étape","المرحلة")} defaultValue={sp.stage}><option value="">{t("Toutes les étapes","كل المراحل")}</option>{Object.entries(stages).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button className={button}>{t("Filtrer","تصفية")}</button></form>
 {rows.filter(x=>(!sp.stage||sp.stage===x.stage)&&[x.company,x.contact,x.notes].join(" ").toLowerCase().includes((sp.q||"").toLowerCase())).map(x=><details key={x.id} className="rounded-xl border border-line p-4">
 <summary className="cursor-pointer break-words"><b>{x.company}</b> · {stages[x.stage]} <span className={due(x)?"font-bold text-deal":""}>{x.follow_up}</span><span className="block text-sm text-ink-soft">{x.contact}</span></summary>
 {x.source.startsWith("https://")&&<a className="text-brand underline" rel="noreferrer" target="_blank" href={x.source}>{t("Vérifier la source","المصدر")}</a>}{editor(x)}</details>)}
 </div>
}
