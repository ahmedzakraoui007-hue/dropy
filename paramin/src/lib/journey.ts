"use client";

export function journey(kind: string, product?: string, shop?: string) {
  if (/^\/(ar\/)?espace-para(\/|$)/.test(location.pathname) || navigator.doNotTrack === "1") return;
  try {
    const now = Date.now();
    const previous = JSON.parse(sessionStorage.getItem("pm-visit") || "null");
    const query = new URLSearchParams(location.search);
    const meta = Boolean(query.get("fbclid")) || /^(facebook|instagram|meta|fb|ig)([_-]ads)?$/i.test(query.get("utm_source") || "") || /(?:^|; )pm_meta_visit=[12]/.test(document.cookie);
    const fresh = !previous || now - previous.at >= 1800000 || (meta && !previous.meta);
    const visit = fresh ? { id: crypto.randomUUID(), meta, at: now } : { ...previous, at: now };
    sessionStorage.setItem("pm-visit", JSON.stringify(visit));
    if (!fresh && kind === "visit") return;
    navigator.sendBeacon("/api/journey", JSON.stringify({ v: visit.id, k: kind, m: visit.meta, p: product, s: shop }));
    return visit.meta ? (parseInt(visit.id[0],16)<8 ? "a" : "b") : null;
  } catch {}
}
