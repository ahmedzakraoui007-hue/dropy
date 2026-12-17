"use client";

import { useEffect, useRef, useState } from "react";
import { getT } from "@/lib/i18n";
import type { Lang } from "@/lib/site";

const client = "ca-pub-7100526837240580";
const key = "pm-guide-ads-v1";
let loader: Promise<void> | undefined;

function loadAds() {
  return loader ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + client;
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.append(script);
  });
}

export default function GuideAd({ lang }: { lang: Lang }) {
  const { t } = getT(lang);
  const anchor = useRef<HTMLDivElement>(null);
  const unit = useRef<HTMLModElement>(null);
  const [state, setState] = useState<"idle" | "ask" | "allowed" | "off">("idle");

  useEffect(() => {
    if (!anchor.current || !window.IntersectionObserver || location.search ||
        navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
    const abort = new AbortController();
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const choice = sessionStorage.getItem(key);
        if (choice === "off") return;
        const response = await fetch("/api/guide-region", { signal: abort.signal, cache: "no-store" });
        if (response.ok && (await response.json()).eligible === true && !abort.signal.aborted)
          setState(choice === "allowed" ? "allowed" : "ask");
      } catch {}
    }, { rootMargin: "300px" });
    observer.observe(anchor.current);
    return () => { observer.disconnect(); abort.abort(); };
  }, []);

  useEffect(() => {
    const el = unit.current;
    if (state !== "allowed" || !el) return;
    const observer = new MutationObserver(() => {
      if (el.dataset.adStatus === "unfilled") setState("off");
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-ad-status"] });
    let active = true;
    loadAds().then(() => {
      if (!active || !el.isConnected || !el.offsetWidth || el.dataset.adsbygoogleStatus) return;
      const w = window as Window & { adsbygoogle?: object[] };
      (w.adsbygoogle ??= []).push({});
    }).catch(() => { if (active) setState("off"); });
    return () => { active = false; observer.disconnect(); };
  }, [state]);

  function choose(value: "allowed" | "off") {
    try { sessionStorage.setItem(key, value); } catch {}
    if (state === "allowed" && value === "off") location.reload();
    else setState(value);
  }

  return <div ref={anchor}>
    {state === "ask" && <aside className="mx-auto my-10 max-w-xl px-5 text-center text-sm text-ink-soft">
      <p>{t.adChoice} <a className="underline" href="https://policies.google.com/technologies/partner-sites">{t.adInfo}</a></p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button className="min-h-11 rounded-lg border border-line px-4" onClick={() => choose("off")}>{t.adReject}</button>
        <button className="min-h-11 rounded-lg border border-line px-4" onClick={() => choose("allowed")}>{t.adAccept}</button>
      </div>
    </aside>}
    {state === "allowed" && <aside className="my-12 text-center text-xs text-ink-soft" aria-label={t.adLabel}>
      <p className="mb-3">{t.adLabel}</p>
      <ins ref={unit} className="adsbygoogle pm-guide-unit" data-ad-client={client} data-ad-slot="5408167827" />
      <div className="mt-8"><button className="min-h-11 underline" onClick={() => choose("off")}>{t.adStop}</button></div>
    </aside>}
  </div>;
}
