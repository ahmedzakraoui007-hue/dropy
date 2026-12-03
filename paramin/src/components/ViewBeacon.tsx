"use client";

import { useEffect } from "react";

export default function ViewBeacon({ id }: { id: string }) {
  useEffect(() => {
    const k = `pmv:${id}`;
    try {
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {}
    const body = JSON.stringify({ id });
    if (!navigator.sendBeacon?.("/api/view", new Blob([body], { type: "application/json" }))) fetch("/api/view", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
  }, [id]);
  return null;
}
