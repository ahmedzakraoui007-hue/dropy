"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {readFavs,writeFavs} from "@/lib/fav-client";
import {parseFavs,serializeFavs} from "@/lib/fav";
import {routineQuote} from "@/lib/routine";
import {lp,type Lang} from "@/lib/site";

type Saved={list:string;name:string;area?:string;base:number|null;due:number};
const key="pm-routine-1";
export default function Routine({lang,save=false,area}:{lang:Lang;save?:boolean;area?:string}){
 const router=useRouter();
 const t=(fr:string,ar:string)=>lang==="ar"?ar:fr;
 const [data,set]=useState<Saved|null>(null);
 const [total,price]=useState<number|null|undefined>(undefined);
 const [error,fail]=useState(false);
 const [busy,wait]=useState(false);
 const [ready,enable]=useState(false);
 const [saved,done]=useState(false);
 const [canNotify,support]=useState(false);
 const [notifications,notify]=useState(false);
 useEffect(()=>{
   try{
     support("Notification" in window && Notification.permission!=="denied"&&!/Android|iPhone|iPad/i.test(navigator.userAgent));
     notify(localStorage.getItem("pm-routine-notify")==="yes"&&Notification.permission==="granted");
   }catch{}
 },[]);
 useEffect(()=>{
   if(save||!notifications||!data||total===undefined)return;
   try{
     const lower=total!==null&&data.base!==null&&total<data.base;
     const due=data.due>0&&data.due<=Date.now();
     const signature=JSON.stringify([data.name,lower?total:null,due?data.due:0]);
     if(!lower&&!due){localStorage.removeItem("pm-routine-sent");return}
     if(localStorage.getItem("pm-routine-sent")===signature)return;
     new Notification("Paramini",{body:lower?(lang==="ar"?"انخفض مجموع سلّتك":"Le total de votre panier a baissé"):(lang==="ar"?"تذكير بتجديد الروتين":"Rappel pour votre routine"),tag:"paramini-routine"});
     localStorage.setItem("pm-routine-sent",signature);
   }catch{support(false)}
 },[save,notifications,data,total,lang]);
 const money=(v:number)=>v.toFixed(3).replace(".",",")+t(" DT"," د.ت");
 useEffect(()=>{
   let live=true;
   try{
    const row=JSON.parse(localStorage.getItem(key)||"null") as Saved|null;
    if(row&&typeof row.name==="string"&&typeof row.list==="string"&&parseFavs(row.list).length&&(row.base===null||Number.isFinite(row.base))){
      set(row);
      if(!save)routineQuote(row.list,row.area).then(v=>{if(live)price(v)}).catch(()=>{if(live)fail(true)});
    }
   }catch{fail(true)}
   enable(true);
   return ()=>{live=false};
 },[save]);
 const problem=error&&<p role="alert">{t("Vérification ou stockage indisponible.","تعذّر التحقق أو الحفظ.")}</p>;
 if(save)return <details className="mt-3 rounded-xl border border-line p-3">
   <summary className="cursor-pointer font-semibold text-brand-deep">{t("Suivre le total de ce panier","متابعة مجموع السلّة")}</summary>
   <p className="my-2 text-sm">{t("Une routine sur cet appareil. Consultez Suivi pour vérifier les baisses, livraison connue incluse, et le rappel. Aucun envoi automatique.","روتين واحد على هذا الجهاز. افتح المتابعة لرؤية انخفاض المجموع مع التوصيل المعروف والتذكير. دون إرسال تلقائي.")}</p>
   <form className="grid gap-3" onSubmit={async e=>{
     e.preventDefault();
     const form=new FormData(e.currentTarget);
     wait(true);fail(false);done(false);
     try{
      const list=serializeFavs(readFavs());
      if(!list)throw Error();
      const days=Number(form.get("days"));
      const row={list,name:String(form.get("name")).trim()||t("Ma routine","روتيني"),area,base:await routineQuote(list,area),due:days?Date.now()+days*86400000:0};
      localStorage.setItem(key,JSON.stringify(row));set(row);done(true);
     }catch{fail(true)}finally{wait(false)}
   }}>
    <label>{t("Nom","الاسم")}<input name="name" className="mt-1 block w-full rounded-lg border border-line p-2" maxLength={48} placeholder={t("Ma routine","روتيني")}/></label>
    <label>{t("Rappel dans Suivi","تذكير في المتابعة")}<select className="ms-2 rounded-lg border border-line p-2" name="days">{[0,15,30,60,90].map(n=><option key={n} value={n}>{n?n+t(" jours"," يوم"):t("Aucun","بدون")}</option>)}</select></label>
    <button disabled={busy||!ready} className="min-h-11 rounded-xl bg-brand font-semibold text-white">{busy?"…":data?t("Remplacer la routine enregistrée","استبدال الروتين المحفوظ"):t("Enregistrer ma routine","حفظ روتيني")}</button>
   </form>
   {problem}
   {saved&&data&&<p role="status" className="mt-3">{data.base===null?t("Enregistrée sans total fiable.","تم الحفظ دون مجموع موثوق."):money(data.base)} · <Link className="underline" href={lp(lang,"/suivi")}>{t("Voir ma routine","عرض روتيني")}</Link></p>}
 </details>;
 if(!data)return problem||null;
 const delta=typeof total==="number"&&data.base!==null?Math.round((data.base-total)*1000)/1000:null;
 return <section className="mb-5 space-y-2 rounded-2xl bg-brand-tint p-4">
   <h2 className="break-words text-xl font-semibold" dir="auto">{data.name}</h2>
   <p>{parseFavs(data.list).length} {t("réf. · livraison connue incluse","منتجات · مع التوصيل المعروف")} {data.area==="tunis"?t("· Grand Tunis","· تونس الكبرى"):data.area==="other"?t("· Autres régions","· بقية المناطق"):""}</p>
   {problem||<p role="status" className="font-bold text-brand-deep">{total===undefined?"…":total===null?t("Aucun total récent fiable","لا مجموع حديث موثوق"):money(total)} {delta!==null&&delta!==0&&(delta>0?t(" · Baisse de "," · انخفاض "):t(" · Hausse de "," · زيادة "))+money(Math.abs(delta))}</p>}
   {data.base!==null&&<p className="text-sm">{t("À l’enregistrement","عند الحفظ")} · {money(data.base)}</p>}
   {!!data.due&&<p>{data.due<=Date.now()?t("Pensez à renouveler votre routine","حان وقت تجديد الروتين"):t("Rappel","تذكير")+" · "+new Date(data.due).toLocaleDateString(lang==="ar"?"ar-TN":"fr-FR")}</p>}
   {canNotify&&<button className="block min-h-11 text-sm font-semibold text-brand-deep underline" aria-pressed={notifications} onClick={async()=>{
     try{
       if(!notifications&&await Notification.requestPermission()!=="granted"){support(false);return}
       localStorage.setItem("pm-routine-notify",notifications?"no":"yes");notify(!notifications);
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
   <button className="p-3 underline" onClick={()=>{if(confirm(t("Supprimer la routine ?","حذف الروتين؟"))){try{localStorage.removeItem(key);localStorage.removeItem("pm-routine-notify");localStorage.removeItem("pm-routine-sent");set(null)}catch{fail(true)}}}}>{t("Supprimer","حذف")}</button>
 </section>
}
