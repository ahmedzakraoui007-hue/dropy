"use client";
import {useEffect,useRef,useState} from "react";
import {chooseImages} from "@/lib/image-choice";
import ProductImage from "./ProductImage";
import {ZoomIn,X} from "lucide-react";

export default function PhotoZoom({images,title,ar}:{images:string[];title:string;ar:boolean}){
 const ref=useRef<HTMLDialogElement>(null);
 const [index,set]=useState(0);
 const [open,show]=useState(false);
 const [ready,enable]=useState(false);
 useEffect(()=>enable(true),[]);
 const photos=chooseImages(images,title).slice(0,6);
 if(!photos.length)return <span>—</span>;
 return <>
  <button type="button" disabled={!ready} className="relative block size-full cursor-zoom-in" aria-label={ar?"تكبير الصورة":"Agrandir la photo"} onClick={()=>{show(true);ref.current?.showModal()}}>
    <ProductImage images={photos} alt={title} lazy={false} priority zoom={1.6} className="size-full object-contain"/>
    {ready&&<ZoomIn className="absolute bottom-0 end-0 size-6 rounded-full bg-white/90 p-1 text-brand-deep"/>}
  </button>
  <dialog aria-label={title} ref={ref} onClose={()=>show(false)} className="m-auto w-[92vw] max-w-xl rounded-3xl p-4 text-ink backdrop:bg-black/60">
    <div className="flex items-center justify-between gap-2"><strong dir="auto">{title}</strong><button className="grid size-11 shrink-0 place-items-center rounded-full bg-mist" aria-label={ar?"إغلاق":"Fermer"} onClick={()=>ref.current?.close()}><X/></button></div>
    {open&&<div className="h-[52dvh]"><ProductImage key={index} images={[photos[index]]} large lazy={false} alt={title} className="size-full object-contain"/></div>}
    {photos.length>1&&<div className="flex justify-center gap-1">{photos.map((url,i)=><button key={url} aria-pressed={index===i} className="size-11 rounded-xl bg-mist aria-pressed:bg-brand aria-pressed:text-white" onClick={()=>set(i)}>{i+1}</button>)}</div>}
  </dialog>
 </>;
}
