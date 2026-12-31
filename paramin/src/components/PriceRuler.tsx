"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type RulerOffer = { shop: string; name: string; price: number };

const dt = (n: number) => n.toFixed(3).replace(".", ",");

export default function PriceRuler({ offers, ar, sweep = false, big = false, onPick }: { offers: RulerOffer[]; ar: boolean; sweep?: boolean; big?: boolean; onPick?: (index: number) => void }) {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const cur = ar ? "د.ت" : "DT";
  const min = offers[0]?.price ?? 0;
  const max = offers[offers.length - 1]?.price ?? 0;
  const at = (price: number) => ((price - min) / (max - min || 1)) * 100;
  const count = offers.length;

  const stop = useCallback(() => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    if (!sweep || count < 3 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let from = 0;
    const step = (now: number) => {
      from ||= now;
      const k = Math.min((now - from) / 1300, 1);
      setActive(Math.round((count - 1) * Math.pow(1 - k, 2.2)));
      if (k < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return stop;
  }, [sweep, count, stop]);

  useEffect(() => onPick?.(active), [active, onPick]);

  if (!count) return null;
  const flat = count < 2 || max - min < 0.05;
  const now = offers[Math.min(active, count - 1)];
  const pos = at(now.price);
  const cheapest = now.price - min < 0.001;

  function point(e: PointerEvent) {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    stop();
    const x = (ar ? box.right - e.clientX : e.clientX - box.left) / box.width * 100;
    let near = 0;
    offers.forEach((o, i) => { if (Math.abs(at(o.price) - x) < Math.abs(at(offers[near].price) - x)) near = i; });
    setActive(near);
  }

  function key(e: KeyboardEvent) {
    const forward = ar ? "ArrowLeft" : "ArrowRight";
    const back = ar ? "ArrowRight" : "ArrowLeft";
    const next = e.key === forward || e.key === "ArrowUp" ? active + 1 : e.key === back || e.key === "ArrowDown" ? active - 1 : e.key === "Home" ? 0 : e.key === "End" ? count - 1 : null;
    if (next == null) return;
    e.preventDefault();
    stop();
    setActive(Math.max(0, Math.min(count - 1, next)));
  }

  return (
    <div className="select-none">
      <div className={`relative ${big ? "h-[6.1rem]" : "h-[4.6rem]"}`}>
        <div
          className={`absolute bottom-0 flex w-max flex-col justify-center ${big ? "h-[5.75rem] max-w-[18rem] px-4" : "h-[4.25rem] max-w-[15rem] px-3.5"} ${cheapest ? "bg-sun text-ink" : "bg-ink text-paper"}`}
          style={{ [ar ? "right" : "left"]: `${pos}%`, transform: `translateX(${ar ? pos : -pos}%)` }}
        >
          <bdi className={`num whitespace-nowrap font-extrabold leading-none tracking-tight ${big ? "text-[2.6rem]" : "text-2xl"}`}>{dt(now.price)} {cur}</bdi>
          <span className={`mt-1.5 flex gap-2 whitespace-nowrap leading-tight ${big ? "text-[15px]" : "text-[13px]"}`}>
            <span className="truncate font-medium" dir="ltr">{now.name}</span>
            {!cheapest && <bdi className="num font-bold text-sun">+{dt(now.price - min)}</bdi>}
          </span>
        </div>
      </div>
      {!flat && <><div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={ar ? "أسعار المتاجر من الأرخص إلى الأغلى" : "Prix des parapharmacies, du moins cher au plus cher"}
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={active + 1}
        aria-valuetext={`${now.name}, ${dt(now.price)} ${cur}`}
        onPointerMove={point}
        onPointerDown={point}
        onKeyDown={key}
        className="relative h-16 cursor-ew-resize touch-pan-y border-b-[3px] border-ink"
      >
        {offers.map((o, i) => (
          <i
            key={o.shop}
            aria-hidden
            className={`pointer-events-none absolute bottom-0 ${i === active ? "z-10 h-full w-1 bg-ink" : i === 0 ? "h-9 w-1 bg-brand" : "h-7 w-0.5 bg-ink/40"}`}
            style={{ insetInlineStart: `min(${at(o.price).toFixed(2)}%, calc(100% - 3px))` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-start justify-between gap-3 text-sm text-ink-soft">
        <span>{ar ? "الأرخص" : "Le moins cher"} <bdi className="num block font-bold text-ink">{dt(min)} {cur}</bdi></span>
        <span className="text-end">{ar ? "الأغلى" : "Le plus cher"} <bdi className="num block font-bold text-ink">{dt(max)} {cur}</bdi></span>
      </div></>}
    </div>
  );
}
