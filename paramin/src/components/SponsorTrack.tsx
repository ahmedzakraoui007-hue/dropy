"use client";

import { useEffect, useRef } from "react";

const send = (body: object) => {
  const data = JSON.stringify(body);
  if (!navigator.sendBeacon?.("/api/sponsor", new Blob([data], { type: "application/json" }))) fetch("/api/sponsor", { method: "POST", body: data, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
};

export default function SponsorTrack({ id, placement, children }: { id: number; placement: string; children: React.ReactNode }) {
  const block = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = `pms:${id}:${placement}:${location.pathname}`;
    if (!block.current || !window.IntersectionObserver || navigator.doNotTrack === "1") return;
    let visible = false;
    let timer: number | undefined;
    const check = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = window.setTimeout(() => {
        if (document.hidden || !visible) return;
        observer.disconnect();
        document.removeEventListener("visibilitychange", check);
        try {
          if (sessionStorage.getItem(k)) return;
          sessionStorage.setItem(k, "1");
        } catch {}
        send({ id, placement });
      }, 1000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      check();
    }, {threshold: 0.5});
    observer.observe(block.current);
    document.addEventListener("visibilitychange", check);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [id, placement]);
  return (
    <div
      ref={block}
      onClickCapture={(e) => {
        if (navigator.doNotTrack !== "1" && (e.target as HTMLElement).closest("a")) send({ id, placement, click: true });
      }}
    >
      {children}
    </div>
  );
}
