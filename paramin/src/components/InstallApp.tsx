"use client";

import { useState, useEffect } from "react";
import type { Lang } from "@/lib/site";

type InstallEvent = Event & { prompt: () => Promise<void> };

export default function InstallApp({lang}: {lang: Lang}) {
  const [event, setEvent] = useState<InstallEvent>();
  const [ios, setIos] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("/paramini-sw.js").catch(()=>{});
    if (matchMedia("(display-mode: standalone)").matches) return;
    setIos(/iphone|ipad/i.test(navigator.userAgent));
    function capture(e: Event) {
      e.preventDefault();
      setEvent(e as InstallEvent);
    }
    const done = () => { setEvent(undefined); setIos(false); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  const ar = lang === "ar";
  const label = ar ? "أضف باراميني للشاشة الرئيسية" : "Installer Paramini";
  if (event) return <button className="min-h-11 text-sm font-semibold text-brand-deep underline" onClick={async () => {
    setEvent(undefined);
    await event.prompt().catch(() => undefined);
  }}>{label}</button>;
  return ios ? <details className="py-3 text-sm">
    <summary className="font-semibold text-brand-deep">{label}</summary>
    <p>{ar ? "في سفاري اختر مشاركة ثم إضافة إلى الشاشة الرئيسية." : "Dans Safari, touchez Partager puis Sur l’écran d’accueil."}</p>
  </details> : null;
}
