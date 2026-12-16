"use client";
import {useEffect,useState} from "react";
import {readFavs,writeFavs} from "@/lib/fav-client";
import {FAV_MAX,type Fav} from "@/lib/fav";

export default function BasketUndo({ar}:{ar:boolean}){
 const [removed,set]=useState<Fav|null>(null);
 useEffect(()=>{
  let previous=readFavs(),timer:number;
  const sync=()=>{
    const next=readFavs();
    const missing=previous.filter(x=>!next.some(y=>x.id===y.id));
    window.clearTimeout(timer);
    set(missing.length===1&&next.length===previous.length-1?missing[0]:null);
    previous=next;
    timer=window.setTimeout(()=>set(null),9000);
  };
  window.addEventListener("pm-fav",sync);
  return ()=>{window.removeEventListener("pm-fav",sync);window.clearTimeout(timer)};
 },[]);
 return <div role="status">{removed&&<div className="fixed bottom-20 start-1/2 z-50 flex w-max max-w-[95vw] -translate-x-1/2 items-center gap-4 rounded-2xl bg-ink px-4 text-sm text-white shadow-xl rtl:translate-x-1/2">
 {ar?"تم حذف المنتج":"Produit retiré"}<button className="min-h-12 font-bold underline" onClick={()=>{
 const list=readFavs();
 if(list.length<FAV_MAX&&!list.some(x=>x.id===removed.id))writeFavs([removed,...list]);
 set(null);
 }}>{ar?"تراجع":"Annuler"}</button></div>}</div>
}
