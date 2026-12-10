"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { readFavs } from "@/lib/fav-client";

export default function FavLink({ href, label }: { href: string; label: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const sync = () => setN(readFavs().length);
    sync();
    window.addEventListener("pm-fav", sync);
    return () => window.removeEventListener("pm-fav", sync);
  }, []);
  return (
    <Link href={href} aria-label={n ? `${label} (${n})` : label} title={label} className="relative grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-brand">
      <ShoppingBasket className={`h-5 w-5 ${n ? "stroke-[2.5] text-brand" : ""}`} aria-hidden />
      {n ? <span className="absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white num">{n}</span> : null}
    </Link>
  );
}
