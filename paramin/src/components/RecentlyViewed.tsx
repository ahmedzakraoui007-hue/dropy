"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { lp, type Lang } from "@/lib/site";

type Viewed = { slug: string; title: string; brand?:string; brandSlug?:string };
const key = "pm-viewed";
const savedKey = "pm-viewed-opt-in";
function expiry() {
  try {
    const until = Number(localStorage.getItem(savedKey));
    if (until > Date.now()) return until;
    localStorage.removeItem(key);
    localStorage.removeItem(savedKey);
  } catch {}
  return 0;
}
function read(): Viewed[] {
  try {
    const data = JSON.parse((expiry() ? localStorage : sessionStorage).getItem(key) ?? "[]");
    return data
      .filter(
        (p: Viewed) =>
          typeof p?.title === "string" && /^[a-z0-9-]+$/.test(p.slug),
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function Remember({ slug, title, brand, brandSlug }: Viewed) {
  useEffect(() => {
    try {
      (expiry() ? localStorage : sessionStorage).setItem(
        key,
        JSON.stringify(
          [{ slug, title, brand, brandSlug }, ...read().filter((p) => p.slug !== slug)].slice(
            0,
            5,
          ),
        ),
      );
    } catch {}
  }, [slug, title, brand, brandSlug]);
  return null;
}

export function RecentlyViewed({ lang }: { lang: Lang }) {
  const [items, setItems] = useState<Viewed[]>([]);
  const [saved,setSaved]=useState(false);
  const [error,setError]=useState(false);
  useEffect(() => {
    const refresh=()=>{setItems(read());setSaved(!!expiry())};
    refresh();
    window.addEventListener("storage",refresh);
    window.addEventListener("pageshow",refresh);
    return ()=>{window.removeEventListener("storage",refresh);window.removeEventListener("pageshow",refresh)};
  }, []);
  function persist() {
    try {
      localStorage.setItem(savedKey,String(Date.now()+30*86400000));
      localStorage.setItem(key,JSON.stringify(items));
      sessionStorage.removeItem(key);
      setSaved(true);
      setError(false);
    } catch {
      try {localStorage.removeItem(savedKey); localStorage.removeItem(key)} catch {}
      setError(true);
    }
  }
  if (!items.length) return null;
  const favorite = items.find(p=>p.brand && typeof p.brand==="string" && typeof p.brandSlug==="string" && /^[a-z0-9-]+$/.test(p.brandSlug) && items.filter(x=>x.brandSlug===p.brandSlug).length>=2);
  return (
    <section className="mt-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          {lang === "ar" ? "شفتهم مؤخرا" : "Consultés récemment"}
        </h2>
        <button
          className="min-h-11 text-sm text-ink-soft underline"
          onClick={() => {
            try {
              sessionStorage.removeItem(key);
              if(saved){localStorage.removeItem(key);localStorage.removeItem(savedKey)}
              setSaved(false);
              setItems([]);
            } catch {setError(true)}
          }}
        >
          {lang === "ar" ? "امسح" : "Effacer"}
        </button>
      </div>
      {favorite && <Link prefetch={false} href={lp(lang,"/marque/"+favorite.brandSlug)} className="mb-2 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-brand-tint px-4 py-2 text-sm font-semibold text-brand-deep">
        <span>{lang==="ar"?"قارن أسعار منتجات":"Comparer les prix de"} <bdi>{favorite.brand}</bdi></span>
        <span aria-hidden>{lang==="ar"?"←":"→"}</span>
      </Link>}
      <div className="flex gap-2 overflow-auto pb-2">
        {items.map((p) => (
          <Link
            key={p.slug}
            prefetch={false}
            href={lp(lang, "/produit/" + p.slug)}
            dir="auto"
            className="w-48 shrink-0 rounded-2xl border border-line bg-mist p-3 text-sm font-medium hover:border-brand"
          >
            <span className="line-clamp-2">{p.title}</span>
          </Link>
        ))}
      </div>
      {saved ? <p className="py-2 text-xs text-ink-soft">{lang==="ar"?"الحفظ مفعّل على الجهاز. المسح يوقفه.":"Enregistrement actif sur cet appareil. Effacer le désactive."}</p> :
        <button type="button" onClick={persist} className="min-h-11 text-start text-sm font-medium text-brand underline underline-offset-4">{lang==="ar"?"احفظ آخر 5 منتجات على الجهاز لمدّة 30 يوم":"Garder mes 5 dernières fiches sur cet appareil pendant 30 jours"}</button>}
      {error && <p role="alert">{lang==="ar"?"تعذّر تعديل التخزين":"Stockage indisponible"}</p>}
    </section>
  );
}
