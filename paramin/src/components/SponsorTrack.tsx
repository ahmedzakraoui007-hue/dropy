"use client";

import { useEffect } from "react";

const send = (body: object) => {
  const data = JSON.stringify(body);
  if (!navigator.sendBeacon?.("/api/sponsor", new Blob([data], { type: "application/json" }))) fetch("/api/sponsor", { method: "POST", body: data, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
};

export default function SponsorTrack({ id, placement, children }: { id: number; placement: string; children: React.ReactNode }) {
  useEffect(() => {
    const k = `pms:${id}:${placement}:${location.pathname}`;
    try {
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {}
    send({ id, placement });
  }, [id, placement]);
  return (
    <div
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("a")) send({ id, placement, click: true });
      }}
    >
      {children}
    </div>
  );
}
