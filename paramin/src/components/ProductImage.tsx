"use client";

import { ImageIcon } from "lucide-react";
import {chooseImages} from "@/lib/image-choice";
import { useEffect, useRef, useState } from "react";

const big = (url: string) => url.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp|gif)(?:\?|$))/i, "");

export default function ProductImage({ images, alt, className = "", lazy = true, large = false, priority = false }: { images: string[]; alt: string; className?: string; lazy?: boolean; large?: boolean; priority?: boolean }) {
  const sorted=chooseImages(images,alt);
  const list = large ? [...new Set(sorted.flatMap((u) => [big(u), u]))] : sorted;
  const [i, setI] = useState(0);
  const ref = useRef<HTMLImageElement>(null);

  const current = list[i];
  useEffect(() => {
    const el = ref.current;
    if (!el || el.complete || i >= Math.min(2,list.length-1)) return;
    let timer: number | undefined;
    const start = () => {
      if (timer !== undefined || el.complete) return;
      timer = window.setTimeout(() => {
        if (ref.current === el && !el.complete) setI(i+1);
      }, 3500);
    };
    const observer = lazy && window.IntersectionObserver ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
    }) : null;
    if (observer) observer.observe(el);
    else start();
    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [current, i, lazy, list.length]);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setI(i + 1);
  }, [i,current]);

  if (i >= list.length) return <div className="grid h-full w-full place-items-center bg-mist text-xs text-ink-soft" role="img" aria-label={alt || undefined}><ImageIcon aria-hidden className="size-6 opacity-50"/></div>;
  return <img ref={ref} key={list[i]} src={list[i]} alt={alt} loading={lazy ? "lazy" : "eager"} fetchPriority={large || priority ? "high" : undefined} decoding={large ? "sync" : "async"} referrerPolicy="no-referrer" onError={() => setI(i + 1)} className={className} />;
}
