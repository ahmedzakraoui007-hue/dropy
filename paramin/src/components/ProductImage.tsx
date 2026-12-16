"use client";

import { useEffect, useRef, useState } from "react";

const big = (url: string) => url.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp|gif)(?:\?|$))/i, "");

export default function ProductImage({ images, alt, className = "", lazy = true, large = false, priority = false }: { images: string[]; alt: string; className?: string; lazy?: boolean; large?: boolean; priority?: boolean }) {
  const sorted=[...images].sort((a,b)=>Number(/black[-_]?friday|destock|soldes|flash[-_]?sale/i.test(a))-Number(/black[-_]?friday|destock|soldes|flash[-_]?sale/i.test(b)));
  const list = large ? [...new Set(sorted.flatMap((u) => [big(u), u]))] : sorted;
  const [i, setI] = useState(0);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setI(i + 1);
  }, [i]);

  if (i >= list.length) return <div className="grid h-full w-full place-items-center bg-mist text-xs text-ink-soft">—</div>;
  return <img ref={ref} key={list[i]} src={list[i]} alt={alt} loading={lazy ? "lazy" : "eager"} fetchPriority={large || priority ? "high" : undefined} decoding={large ? "sync" : "async"} referrerPolicy="no-referrer" onError={() => setI(i + 1)} className={className} />;
}
