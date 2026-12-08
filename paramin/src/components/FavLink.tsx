"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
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
    <Link href={href} aria-label={n ? `${label} (${n})` : label} title={label} className="relative grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-[#c2255c]">
      <Heart className={`h-5 w-5 ${n ? "fill-[#e64980] text-[#c2255c]" : ""}`} aria-hidden />
      {n ? <span className="absolute -end-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#c2255c] px-1 text-[11px] font-bold text-white num">{n}</span> : null}
    </Link>
  );
}
