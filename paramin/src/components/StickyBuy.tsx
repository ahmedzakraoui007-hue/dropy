"use client";

import { useEffect, useState, type ReactNode } from "react";

export default function StickyBuy({ watch, children }: { watch: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById(watch);
    if (!el) {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 py-2.5 shadow-[0_-6px_20px_-12px_rgba(0,0,0,0.25)] transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`} inert={!show}>
      {children}
    </div>
  );
}
