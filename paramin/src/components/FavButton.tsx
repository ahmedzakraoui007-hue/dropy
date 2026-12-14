"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBasket } from "lucide-react";
import { readFavs, toggleFav } from "@/lib/fav-client";

export default function FavButton({ id, price, add, remove, disabled=false, full = false, className = "" }: { id: string; price: number | null; add: string; remove: string; disabled?:boolean; full?: boolean; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(readFavs().some((f) => f.id === id));
    sync();
    window.addEventListener("pm-fav", sync);
    return () => window.removeEventListener("pm-fav", sync);
  }, [id]);
  const Icon = on ? Check : ShoppingBasket;
  const label = on ? remove : add;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={on}
      aria-label={full ? undefined : label}
      title={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOn(toggleFav(id, price));
      }}
      className={
        full
          ? `inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition ${on ? "border-brand bg-brand-tint text-brand-deep" : "border-line text-ink hover:border-brand hover:text-brand-deep"} ${className}`
          : `grid h-11 w-11 place-items-center rounded-full bg-paper/90 shadow-sm ring-1 ring-line transition hover:scale-110 ${className}`
      }
    >
      <Icon className={`h-[18px] w-[18px] transition ${on ? "stroke-[2.5] text-brand" : "text-ink-soft"}`} aria-hidden />
      {full ? label : null}
    </button>
  );
}
