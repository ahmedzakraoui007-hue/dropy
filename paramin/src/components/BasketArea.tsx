"use client";
import {useRouter} from "next/navigation";
import {useEffect,useState,useTransition} from "react";
import type {Area} from "@/lib/shipping";

export default function BasketArea({area,ar}:{area?:Area;ar:boolean}){
  const router=useRouter();
  const [pending,start]=useTransition();
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  return <label className="my-3 flex flex-wrap items-center gap-2 rounded-xl bg-mist p-3 text-sm">
    {ar?"منطقة توصيل":"Zone de livraison"}
    <select className="min-h-11 max-w-full rounded-xl border border-line bg-paper px-3" disabled={!ready || pending} value={area ?? ""} onChange={e=>{
      document.cookie="pm_area="+e.target.value+"; Path=/; SameSite=Lax; Max-Age="+(e.target.value?"7776000":"0");
      start(()=>router.refresh());
    }}>
      <option value="">{ar?"اختر المنطقة":"Choisir une zone"}</option>
      <option value="tunis">{ar?"تونس الكبرى":"Grand Tunis"}</option>
      <option value="other">{ar?"بقية المناطق":"Autres régions"}</option>
    </select>
    {pending && <span role="status">{ar?"جارٍ الحساب…":"Calcul en cours…"}</span>}
  </label>;
}
