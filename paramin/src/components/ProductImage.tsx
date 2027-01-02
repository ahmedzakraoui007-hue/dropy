"use client";

import { ImageIcon } from "lucide-react";
import {chooseImages} from "@/lib/image-choice";
import { frameStyle, splitFrame } from "@/lib/photo-frame";
import { IMAGE_PATIENCE, raceImages } from "@/lib/image-race";
import { useEffect, useRef, useState } from "react";

const big = (url: string) => url.replace(/-\d{2,4}x\d{2,4}(?=\.(?:jpe?g|png|webp|gif)(?:\?|$))/i, "");

const WAITING = {
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>')}")`,
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
};

export default function ProductImage({ images, alt, className = "", lazy = true, large = false, priority = false, zoom }: { images: string[]; alt: string; className?: string; lazy?: boolean; large?: boolean; priority?: boolean; zoom?: number }) {
  const photos = images.map(splitFrame);
  const sorted=chooseImages(photos.map(p => p.url),alt);
  const list = large ? [...new Set(sorted.flatMap((u) => [big(u), u]))] : sorted;
  const [i, setI] = useState(0);
  const [late, setLate] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  const current = list[i];
  const frame = large ? undefined : frameStyle(photos.find(p => p.url === current)?.box, zoom);
  const key = list.join(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el || el.complete || i >= list.length - 1) return;
    let stop: (() => void) | undefined;
    const start = () => {
      if (stop || el.complete) return;
      stop = raceImages(list, i, (index) => {
        if (ref.current === el && !el.complete) setI(index);
      });
    };
    const observer = lazy && window.IntersectionObserver ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) start();
    }) : null;
    if (observer) observer.observe(el);
    else start();
    el.addEventListener("load", halt);
    function halt() {
      stop?.();
    }
    return () => {
      observer?.disconnect();
      el.removeEventListener("load", halt);
      stop?.();
    };
  }, [key, i, lazy]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (ref.current && !ref.current.complete) setLate(true);
    }, IMAGE_PATIENCE);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setI(i + 1);
  }, [i,current]);

  if (i >= list.length) return <div className="grid h-full w-full place-items-center bg-mist text-xs text-ink-soft" role="img" aria-label={alt || undefined}><ImageIcon aria-hidden className="size-6 opacity-50"/></div>;
  return <img ref={ref} key={list[i]} src={list[i]} alt={alt} loading={lazy ? "lazy" : "eager"} fetchPriority={large || priority ? "high" : undefined} decoding={large ? "sync" : "async"} referrerPolicy="no-referrer" onLoad={() => setLate(false)} onError={() => setI(i + 1)} style={late ? WAITING : frame} className={className} />;
}
