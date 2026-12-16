"use client";

import {metaSource} from "@/lib/campaign";
import { journey } from "@/lib/journey";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { track } from "@vercel/analytics";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

const KEEP = /^(utm_[a-z]+|source|ref)$/;

function clean(event: BeforeSendEvent) {
  const url = new URL(event.url);
  if (/^\/(ar\/)?espace-para(\/|$)/.test(url.pathname)) return null;
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) if (!KEEP.test(key)) url.searchParams.delete(key);
  return { ...event, url: url.toString() };
}

function JourneyPage() {
  const path = usePathname();
  const query = useSearchParams().get("q");
  useEffect(() => {
    const id = path.match(/\/produit\/[^/]+-([0-9a-f]{8}(?:[0-9a-f]{8})?)$/)?.[1];
    if (id) journey("view", id);
    else if (path.endsWith("/favoris")) journey("basket");
    else if (path.endsWith("/recherche") && query?.trim()) journey("search");
    else journey("visit");
  }, [path, query]);
  return null;
}

export default function SiteAnalytics() {
  useEffect(() => {
    if (/^\/(ar\/)?espace-para(\/|$)/.test(location.pathname)) return;
    const query = new URLSearchParams(location.search);
    const {meta}=metaSource(query);
    const channel=query.get("utm_content")??"";
    if(navigator.doNotTrack!=="1" && query.get("utm_source")==="paramini" && query.get("utm_medium")==="referral" && query.get("utm_campaign")==="invitation" && ["native","whatsapp","facebook","copy"].includes(channel)){
      track("Referral landing",{channel});
    }
    if(!meta && query.get("utm_source"))document.cookie="pm_meta_visit=; Path=/; Max-Age=0; SameSite=Lax";
    const state = () => document.cookie.match(/(?:^|; )pm_meta_visit=([12])(?:;|$)/)?.[1];
    const save = (value: string) => { document.cookie = "pm_meta_visit=" + value + "; Path=/; Max-Age=1800; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); };
    const current = state();
    if (current) save(current);
    else if (meta) {
      save("1");
      track("Meta visit");
    }
    journey("visit");
    const outbound = (event: MouseEvent) => {
      if ((event.type === "click" && event.button !== 0) || (event.type === "auxclick" && event.button !== 1)) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.origin !== location.origin) return;
      const match = /^\/go\/[^/]+\/([a-z0-9-]+)\/?$/.exec(anchor.pathname);
      if (match) measure(match[1], location.pathname.endsWith("/favoris") ? "basket" : location.pathname.includes("/comparer") ? "compare" : "product");
    };
    const measure = (shop: string, source: string) => {
      journey(source === "transfer" ? "transfer" : "click", undefined, shop);
      if (source === "transfer") track("Basket transfer started", { shop });
      const value = state();
      if (!value) return;
      save("2");
      if (value === "1") track("Meta redirected visit", { shop });
      track("Meta outbound click", { shop, source });
    };
    const basket = (event: Event) => measure((event as CustomEvent<string>).detail, "transfer");
    window.addEventListener("pm-basket-outbound", basket);
    document.addEventListener("click", outbound, true);
    document.addEventListener("auxclick", outbound, true);
    return () => {
      window.removeEventListener("pm-basket-outbound", basket);
      document.removeEventListener("click", outbound, true);
      document.removeEventListener("auxclick", outbound, true);
    };
  }, []);
  return <><Analytics beforeSend={clean} /><Suspense fallback={null}><JourneyPage /></Suspense></>;
}
