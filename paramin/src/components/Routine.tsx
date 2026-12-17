"use client";
import {useCallback,useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {readFavs,writeFavs} from "@/lib/fav-client";
import {parseFavs,serializeFavs} from "@/lib/fav";
import {nextDue,reminderDue} from "@/lib/savings";
import {savePush,moveReminder} from "@/lib/push";
import vapid from "@/content/push-public.json";
import {routineQuote,routineDetails} from "@/lib/routine";
import {lp,type Lang} from "@/lib/site";

type Saved={list:string;name:string;area?:string;base:number|null;days?:number;due:number};
type CompareRow={name:string;total:number|null;count:number;zone?:string;delta:number|null};
const slots=[1,2,3,4,5];
export default function Routine({lang,save=false,area}:{lang:Lang;save?:boolean;area?:string}){
 const [table,updateTable]=useState<Record<number,CompareRow|null>>({});
 const report=useCallback((id:number,row:CompareRow|null)=>updateTable(old=>({...old,[id]:row})),[]);
 const [slot,choose]=useState(1);
 const [expanded,expand]=useState(false);
 const [names,update]=useState<string[]>([]);
 useEffect(()=>{
  const list=slots.map(n=>{try{return JSON.parse(localStorage.getItem("pm-routine-"+n)||"null")?.name||""}catch{return ""}});
  update(list);
  choose(Math.max(1,list.indexOf("")+1));
 },[]);
 const ar=lang==="ar";
 const money=(n:number)=>n.toFixed(3).replace(".",",")+(ar?" د.ت":" DT");
 if(!save)return <>
   {Object.values(table).filter(Boolean).length>1 && <nav className="mb-4 rounded-2xl border border-line p-4" aria-label={ar?"مقارنة الروتينات":"Comparaison des routines"}>
     <h2 className="mb-2 font-semibold">{ar?"قارن سلّاتك":"Comparer mes routines"}</h2>
     <p className="mb-2 text-xs text-ink-soft">{ar?"مجموع كل سلّة مع التوصيل المعروف. الفارق مقارنة بيوم الحفظ.":"Total de chaque panier avec livraison connue. Écart depuis son enregistrement."}</p>
     {slots.map(n=>{
       const r=table[n];
       return r&&<a key={n} href={"#routine-"+n} className="flex min-h-11 items-center justify-between gap-2 border-t border-line py-2 text-sm">
         <span className="min-w-0 break-words"><bdi>{r.name}</bdi><small className="block">{r.count} {ar?"منتجات":"réf."}{r.zone==="tunis"?(ar?" · تونس الكبرى":" · Grand Tunis"):r.zone==="other"?(ar?" · بقية المناطق":" · Autres régions"):""}</small></span>
         <span className="shrink-0 text-end"><bdi className="font-semibold">{r.total==null?"—":money(r.total)}</bdi>
         {r.delta!=null&&r.delta!==0&&<bdi className={r.delta>0?"block text-brand-deep":"block text-deal"}>{r.delta>0?"−":"+"}{money(Math.abs(r.delta))}</bdi>}</span>
       </a>;
     })}
   </nav>}
   {slots.map(n=><Entry key={n} slot={n} lang={lang} report={report}/>)}
 </>;
 if(!names.length)return null;
 return <Entry key={slot} slot={slot} lang={lang} area={area} save onSaved={name=>update(names.map((v,i)=>i===slot-1?name:v))} expanded={expanded} selector={<label>{lang==="ar"?"مكان الحفظ":"Emplacement"}<select className="mt-1 block w-full rounded-lg border border-line p-2" value={slot} onChange={e=>{expand(true);choose(Number(e.target.value))}}>{slots.map(n=><option key={n} value={n}>{n} · {names[n-1]||(lang==="ar"?"روتين جديد":"Nouvelle routine")}</option>)}</select></label>}/>;
}
function Entry({report,slot,lang,area,save=false,selector,onSaved,expanded=false}:{report?:(id:number,row:CompareRow|null)=>void;slot:number;lang:Lang;area?:string;save?:boolean;expanded?:boolean;selector?:React.ReactNode;onSaved?:(name:string)=>void}){
 const key="pm-routine-"+slot;
 const router=useRouter();
 const [push,activePush]=useState(false);
 const [possible,allow]=useState(false);
 const [opened,open]=useState(expanded);
 useEffect(()=>{
   try{allow("PushManager" in window&&"serviceWorker" in navigator&&"Notification" in window);activePush(!!localStorage.getItem(key+"-push"))}catch{}
 },[key]);
 async function cancel(){
   const id=localStorage.getItem(key+"-push");
   if(id&&!await savePush(id))throw Error();
   localStorage.removeItem(key+"-push");activePush(false);
 }
 async function toggle(){
   if(!data)return;
   wait(true);fail(false);
   try{
    if(push){await cancel();return}
    if(await Notification.requestPermission()!=="granted")throw Error();
    await navigator.serviceWorker.register("/paramini-sw.js");
    const reg=await navigator.serviceWorker.ready;
    const sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:vapid.key});
    const token=crypto.randomUUID();
    localStorage.setItem(key+"-push",token);
    if(!await savePush(token,{list:data.list,area:data.area,base:data.base,due:data.due,lang,sub:sub.toJSON()})){localStorage.removeItem(key+"-push");throw Error()}
    activePush(true);
   }catch{fail(true)}finally{wait(false)}
 }
 const t=(fr:string,ar:string)=>lang==="ar"?ar:fr;
 const [data,set]=useState<Saved|null>(null);
 const [detail,price]=useState<Awaited<ReturnType<typeof routineDetails>>|undefined>();
 const total=detail===undefined?undefined:detail?.total??null;
 const [reminderError,showReminderError]=useState(false);
 useEffect(()=>{
   if(!report)return;
   report(slot,data?{name:data.name,total:total??null,count:parseFavs(data.list).length,zone:data.area,delta:typeof total==="number"&&data.base!=null?Math.round((data.base-total)*1000)/1000:null}:null);
 },[report,data,total,slot]);
 const [error,fail]=useState(false);
 const [busy,wait]=useState(false);
 const [ready,enable]=useState(false);
 const [saved,done]=useState(false);
 const [canNotify,support]=useState(false);
 const [notifications,notify]=useState(false);
 useEffect(()=>{
   try{
     support("Notification" in window && Notification.permission!=="denied"&&!/Android|iPhone|iPad/i.test(navigator.userAgent));
     notify(localStorage.getItem(key+"-notify")==="yes"&&Notification.permission==="granted");
   }catch{}
 },[]);
 useEffect(()=>{
   if(save||push||!notifications||!data||total===undefined)return;
   try{
     const lower=total!==null&&data.base!==null&&total<data.base;
     const due=reminderDue(data.due);
     const signature=JSON.stringify([data.name,lower?total:null,due?data.due:0]);
     if(!lower&&!due){localStorage.removeItem(key+"-sent");return}
     if(localStorage.getItem(key+"-sent")===signature)return;
     new Notification("Paramini",{body:lower?(lang==="ar"?"انخفض مجموع سلّتك":"Le total de votre panier a baissé"):(lang==="ar"?"تذكير بتجديد الروتين":"Rappel pour votre routine"),tag:key});
     localStorage.setItem(key+"-sent",signature);
   }catch{support(false)}
 },[save,push,notifications,data,total,lang,key]);
 const money=(v:number)=>v.toFixed(3).replace(".",",")+t(" DT"," د.ت");
 useEffect(()=>{
   let live=true;
   try{
    const row=JSON.parse(localStorage.getItem(key)||"null") as Saved|null;
    if(row&&typeof row.name==="string"&&typeof row.list==="string"&&parseFavs(row.list).length&&(row.base===null||Number.isFinite(row.base))){
      set(row);
      if(!save)routineDetails(row.list,row.area).then(v=>{if(live)price(v)}).catch(()=>{if(live)fail(true)});
    }
   }catch{fail(true)}
   enable(true);
   return ()=>{live=false};
 },[save]);
 const problem=error&&<p role="alert">{t("Vérifiez votre connexion, les autorisations de notification et le stockage.","تعذّر التحقق أو الحفظ.")}</p>;
 if(save)return <details open={opened} onToggle={e=>open(e.currentTarget.open)} className="mt-3 rounded-xl border border-line p-3">
   <summary className="cursor-pointer font-semibold text-brand-deep">{t("Suivre le total de ce panier","متابعة مجموع السلّة")}</summary>
   <p className="my-2 text-sm">{t("Jusqu’à cinq routines sur cet appareil. Consultez Suivi pour vérifier les baisses, livraison connue incluse, et le rappel. Aucun envoi automatique.","حتى خمسة روتينات على هذا الجهاز. افتح المتابعة لرؤية انخفاض المجموع مع التوصيل المعروف والتذكير. دون إرسال تلقائي.")}</p>
   <form className="grid gap-3" onSubmit={async e=>{
     e.preventDefault();
     if(data&&!confirm(t("Remplacer cette routine et arrêter ses alertes ?","استبدال الروتين وإيقاف إشعاراته؟")))return;
     const form=new FormData(e.currentTarget);
     wait(true);fail(false);done(false);
     try{
      const list=serializeFavs(readFavs());
      if(!list)throw Error();
      const days=Number(form.get("days"));
      const row={list,name:String(form.get("name")).trim()||t("Ma routine","روتيني"),area,base:await routineQuote(list,area),days,due:days?nextDue(days):0};
      await cancel();
      localStorage.removeItem(key+"-notify");localStorage.removeItem(key+"-sent");
      localStorage.setItem(key,JSON.stringify(row));onSaved?.(row.name);set(row);done(true);
     }catch{fail(true)}finally{wait(false)}
   }}>
    {selector}
    <label>{t("Nom","الاسم")}<input name="name" className="mt-1 block w-full rounded-lg border border-line p-2" maxLength={48} placeholder={t("Ma routine","روتيني")}/></label>
    <label>{t("Rappel dans Suivi","تذكير في المتابعة")}<select className="ms-2 rounded-lg border border-line p-2" name="days">{[0,7,15,30,45,60,90].map(n=><option key={n} value={n}>{n?n+t(" jours"," يوم"):t("Aucun","بدون")}</option>)}</select></label>
    <button disabled={busy||!ready} className="min-h-11 rounded-xl bg-brand font-semibold text-white">{busy?"…":data?t("Remplacer la routine enregistrée","استبدال الروتين المحفوظ"):t("Enregistrer ma routine","حفظ روتيني")}</button>
   </form>
   {problem}
   {saved&&data&&<p role="status" className="mt-3">{data.base===null?t("Enregistrée sans total fiable.","تم الحفظ دون مجموع موثوق."):money(data.base)} · <Link className="underline" href={lp(lang,"/suivi")}>{t("Voir ma routine","عرض روتيني")}</Link></p>}
 </details>;
 if(!data)return problem||null;
 async function reschedule(days:number){
   if(!data||busy)return;
   wait(true);showReminderError(false);
   try{
     const due=days?nextDue(days):0;
     const token=localStorage.getItem(key+"-push");
     if(token&&!await moveReminder(token,due))throw Error();
     const updated={...data,due,days:days===7&&data.days?data.days:days};
     localStorage.setItem(key,JSON.stringify(updated));
     localStorage.removeItem(key+"-sent");
     set(updated);
   }catch{showReminderError(true)}finally{wait(false)}
 }
 const delta=typeof total==="number"&&data.base!==null?Math.round((data.base-total)*1000)/1000:null;
 return <section id={"routine-"+slot} className="scroll-mt-32 mb-5 space-y-2 rounded-2xl bg-brand-tint p-4">
   <h2 className="break-words text-xl font-semibold" dir="auto">{data.name}</h2>
   <p>{parseFavs(data.list).length} {t("réf. · livraison connue incluse","منتجات · مع التوصيل المعروف")} {data.area==="tunis"?t("· Grand Tunis","· تونس الكبرى"):data.area==="other"?t("· Autres régions","· بقية المناطق"):""}</p>
   {problem||<p role="status" className="font-bold text-brand-deep">{total===undefined?"…":total===null?t("Aucun total récent fiable","لا مجموع حديث موثوق"):money(total)} {delta!==null&&delta!==0&&(delta>0?t(" · Baisse de "," · انخفاض "):t(" · Hausse de "," · زيادة "))+money(Math.abs(delta))}</p>}
   {data.base!==null&&<p className="text-sm">{t("À l’enregistrement","عند الحفظ")} · {money(data.base)}</p>}
   {detail && <details className="rounded-xl bg-white p-3 text-sm">
     <summary className="cursor-pointer font-semibold text-brand-deep">{detail.parcels.length===2?t("Deux commandes","طلبان"):t("Une commande","طلب واحد")} · {t("Voir le détail","عرض التفاصيل")}</summary>
     {detail.parcels.map(p=><div key={p.shop} className="mt-3 border-t border-line pt-2">
       <strong>{p.shop} · {money(p.total??0)}</strong>
       <span className="block text-ink-soft">{t("Dont livraison","منها التوصيل")} · {money(p.ship??0)}</span>
       {p.items.map((i,k)=><p className="mt-1 break-words" key={k}>{i.quantity} × <bdi>{i.title}</bdi></p>)}
     </div>)}
     {detail.single!=null&&detail.single>detail.total&&<p className="mt-2 font-semibold">{t("En une commande","في طلب واحد")} · {money(detail.single)} · {t("Écart","الفرق")} {money(detail.single-detail.total)}</p>}
   </details>}
   {!!data.due&&<p>{reminderDue(data.due)?t("Pensez à renouveler votre routine","حان وقت تجديد الروتين"):t("Rappel","تذكير")+" · "+new Date(data.due).toLocaleDateString(lang==="ar"?"ar-TN":"fr-FR",{timeZone:"Africa/Tunis"})}</p>}
   {reminderDue(data.due) && <div className="flex flex-wrap gap-2 text-sm">
     <button disabled={busy} className="min-h-11 rounded-xl bg-paper px-3 font-semibold" onClick={()=>reschedule(data.days||30)}>{t("Renouvelé · rappeler dans ","تم التجديد · تذكير بعد ")}{data.days||30}{t(" jours"," يوم")}</button>
     {data.days!==7&&<button disabled={busy} className="min-h-11 underline" onClick={()=>reschedule(7)}>{t("Dans une semaine","بعد أسبوع")}</button>}
     <button disabled={busy} className="min-h-11 underline" onClick={()=>reschedule(0)}>{t("Terminer le rappel","إنهاء التذكير")}</button>
   </div>}
   {reminderError&&<p role="alert">{t("Rappel inchangé. Vérifiez la connexion ou réactivez les alertes si elles ont expiré.","لم يتغير التذكير. تثبّت من الاتصال أو جدّد الإشعارات.")}</p>}
   {(possible||push)&&<div className="my-2 rounded-xl bg-white p-3 text-sm"><p>{t("Alertes quotidiennes en cas de baisse ou de rappel, même site fermé. Références, quantités, zone, total, rappel et abonnement de notification conservés au maximum 180 jours.","إشعارات عند الانخفاض أو التذكير حتى والموقع مغلق. نحفظ المراجع والكميات والمنطقة والمجموع والتذكير وبيانات الإشعار لمدة أقصاها 180 يوماً.")}</p><button type="button" disabled={busy} className="min-h-11 font-semibold text-brand underline" aria-pressed={push} onClick={toggle}>{push?t("Arrêter les alertes en arrière-plan","إيقاف إشعارات الخلفية"):t("Activer les alertes en arrière-plan","تفعيل إشعارات الخلفية")}</button></div>}
   {canNotify&&!push&&<button className="block min-h-11 text-sm font-semibold text-brand-deep underline" aria-pressed={notifications} onClick={async()=>{
     try{
       if(!notifications&&await Notification.requestPermission()!=="granted"){support(false);return}
       localStorage.setItem(key+"-notify",notifications?"no":"yes");notify(!notifications);
     }catch{support(false)}
   }}>{notifications?t("Arrêter les notifications de routine","إيقاف إشعارات الروتين"):t("Me signaler les baisses et rappels à l’ouverture de Suivi","نبّهني بالانخفاض والتذكيرات عند فتح المتابعة")}</button>}
   <button className="rounded-lg bg-brand px-3 py-3 text-white" onClick={()=>{
     const list=parseFavs(data.list);
     if(readFavs().length&&!confirm(t("Remplacer le panier actuel par cette routine ?","استبدال السلّة بالروتين؟")))return;
     writeFavs(list);
     const zone=data.area==="tunis"||data.area==="other"?data.area:"";
     document.cookie="pm_area="+zone+"; Path=/; SameSite=Lax; Max-Age="+(zone?7776000:0);
     router.push(lp(lang,"/favoris"));router.refresh();
   }}>{t("Reprendre le panier","استرجاع السلّة")}</button>
   <button className="p-3 underline" disabled={busy} onClick={async()=>{if(confirm(t("Supprimer la routine ?","حذف الروتين؟"))){try{await cancel();localStorage.removeItem(key);localStorage.removeItem(key+"-notify");localStorage.removeItem(key+"-sent");set(null)}catch{fail(true)}}}}>{t("Supprimer","حذف")}</button>
 </section>
}
