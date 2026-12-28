"use client";

import { journey } from "@/lib/journey";
import { track } from "@vercel/analytics";
import { useEffect, useRef, useState } from "react";
import { prepareBasket } from "@/lib/prepare-basket";
import { getT } from "@/lib/i18n";

export default function BuyBasket({
  shop,
  name,
  ids,
  fallback,
  lang,
}: {
  shop: string;
  name: string;
  ids: string[];
  fallback: React.ReactNode;
  lang: "fr" | "ar";
}) {
  const { t } = getT(lang);
  const control=useRef<HTMLButtonElement>(null);
  const [variant,setVariant]=useState<"a"|"b">("a");
  useEffect(()=>{
    const el=control.current;
    if(!el||navigator.doNotTrack==="1")return;
    try{
      const v=sessionStorage.getItem("pm-cart-test")||(crypto.getRandomValues(new Uint8Array(1))[0]<128?"a":"b");
      if(v!=="a"&&v!=="b")return;
      sessionStorage.setItem("pm-cart-test",v);
      setVariant(v);
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.5)){
          journey("cart_"+v,undefined,shop);
          observer.disconnect();
        }
      },{threshold:0.5});
      observer.observe(el);
      return ()=>observer.disconnect();
    }catch{}
  },[shop]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function buy(event: React.MouseEvent<HTMLButtonElement>) {
    if (busy) return;
    const button = event.currentTarget;
    setBusy(true);
    setError("");
    let message = t.transferFailed;
    try {
      const result = await prepareBasket(shop, ids);
      if (!button.isConnected) return;
      if (result && "url" in result) {
        button.dispatchEvent(
          new CustomEvent("pm-basket-outbound", {
            detail: shop,
            bubbles: true,
          }),
        );
        window.location.assign(result.url);
        return;
      }
      if (result && "limitedProduct" in result) message = t.transferQuantity(result.limitedProduct);
    } catch {}
    setBusy(false);
    setError(message);
    journey("failed", undefined, shop);
    track("Basket transfer unavailable", { shop });
  }
  return (
    <div className="my-3">
      <button
        type="button"
        ref={control}
        aria-busy={busy}
        disabled={busy}
        onClick={buy}
        className="min-h-12 w-full rounded-xl bg-brand hover:bg-brand-deep sm:w-auto px-5 py-3 font-semibold text-white disabled:opacity-60"
      >
        {busy
          ? t.prepareBasket
          : error
            ? (lang === "ar" ? "عاود المحاولة" : "Réessayer avec") + " " + name
            : variant==="b" ? (lang==="ar"?"نقل السلّة إلى ":"Transférer mon panier chez ")+name : t.buyBasket + " " + name}
      </button>
      <p aria-live="polite" className="mt-1 text-xs text-ink-soft">{busy ? (lang==="ar"?"نتثبّت من توفّر المنتجات قبل فتح المتجر…":"Vérification des disponibilités avant d’ouvrir la boutique…") : t.transferNotice}</p>
      {error && (
        <p role="alert" className="mt-2 text-sm">
          {error}
        </p>
      )}
      <details open={error ? true : undefined} className="mt-2">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-brand-deep">{t.transferManual}</summary>
        {fallback}
      </details>
    </div>
  );
}
