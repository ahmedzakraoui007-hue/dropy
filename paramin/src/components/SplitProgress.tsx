"use client";

import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";

type Props = { basket: string; shops: { id: string; name: string }[]; labels: { opened: string; next: string } };

export default function SplitProgress({ basket, shops, labels }: Props) {
  const [opened, setOpened] = useState<string[]>([]);
  useEffect(() => {
    const key = "pm-split:" + basket;
    let seen: string[] = [];
    try { seen = JSON.parse(sessionStorage.getItem(key) || "[]"); } catch {}
    setOpened(seen);
    function once(name: string) {
      try {
        if (sessionStorage.getItem(name)) return;
        sessionStorage.setItem(name, "1");
        track(name);
      } catch {}
    }
    once("Split basket viewed");
    function mark(shop: string) {
      if (!shops.some(s => s.id === shop) || seen.includes(shop)) return;
      seen = [...seen, shop];
      try { sessionStorage.setItem(key, JSON.stringify(seen)); } catch {}
      setOpened(seen);
      if (seen.length === 2) once("Split basket both shops opened");
    }
    function handle(e: Event) {
      if (!(e.target instanceof Element)) return;
      const parcel = e.target.closest<HTMLElement>("[data-split-shop]");
      if (!parcel?.dataset.splitShop) return;
      if (e instanceof MouseEvent && (e.button > 1 || !e.target.closest("a[href^='/go/']"))) return;
      mark(parcel.dataset.splitShop);
    }
    document.addEventListener("click", handle, true);
    document.addEventListener("auxclick", handle, true);
    document.addEventListener("pm-basket-outbound", handle, true);
    return () => {
      document.removeEventListener("click", handle, true);
      document.removeEventListener("auxclick", handle, true);
      document.removeEventListener("pm-basket-outbound", handle, true);
    };
  }, [basket, shops]);
  const next = shops.find(s => !opened.includes(s.id));
  return opened.length > 0 && <p role="status" className="my-3 rounded-xl bg-paper p-3">{labels.opened} · {opened.length}/2 {next && <a className="ms-2 font-semibold text-brand underline" href={"#parcel-" + next.id}>{labels.next} {next.name}</a>}</p>;
}
