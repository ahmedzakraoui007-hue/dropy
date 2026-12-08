"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Carousel({ children, prev, next, label, tone = "brand" }: { children: ReactNode; prev: string; next: string; label: string; tone?: "brand" | "deal" | "ink" }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft);
    setEdge({ start: x < 8, end: x + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const btn = tone === "deal" ? "bg-deal text-white hover:bg-[#a33608]" : tone === "ink" ? "bg-ink text-white hover:bg-black" : "bg-brand text-white hover:bg-brand-deep";

  return (
    <div className="relative">
      <ul ref={track} aria-label={label} className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 md:mx-0 md:px-0">
        {Children.map(children, (c) => (
          <li className="w-[44%] shrink-0 snap-start sm:w-[31%] lg:w-[calc((100%-60px)/6)]">{c}</li>
        ))}
      </ul>
      <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label={prev} className={`absolute -start-4 top-[38%] hidden h-11 w-11 place-items-center rounded-full shadow-lg transition disabled:pointer-events-none disabled:opacity-0 md:grid ${btn}`}>
        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
      </button>
      <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label={next} className={`absolute -end-4 top-[38%] hidden h-11 w-11 place-items-center rounded-full shadow-lg transition disabled:pointer-events-none disabled:opacity-0 md:grid ${btn}`}>
        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
      </button>
    </div>
  );
}
