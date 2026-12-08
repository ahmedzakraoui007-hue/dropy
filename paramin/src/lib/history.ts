import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { getCatalog, promos, type Product } from "./catalog";

type History = { updated: string | null; since: string | null; items: Record<string, [string, number][]> };

const file = path.join(process.cwd(), "data", "history.json");
const g = globalThis as unknown as { __paraminHistory?: History & { mtime: number } };

function load(): History {
  let mtime = 0;
  try {
    mtime = statSync(file).mtimeMs;
  } catch {
    return { updated: null, since: null, items: {} };
  }
  if (g.__paraminHistory && g.__paraminHistory.mtime === mtime) return g.__paraminHistory;
  try {
    const h = JSON.parse(readFileSync(file, "utf8")) as History;
    g.__paraminHistory = { ...h, mtime };
    return g.__paraminHistory;
  } catch {
    return { updated: null, since: null, items: {} };
  }
}

const dayOffset = (days: number) => new Date(Date.now() - days * 86400000).toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });

export const historySince = () => load().since;

export function priceAt(points: [string, number][], day: string) {
  let v: number | null = null;
  for (const [d, p] of points) {
    if (d > day) break;
    v = p;
  }
  return v;
}

export function productHistory(id: string, days = 90) {
  const points = load().items[id] || [];
  const from = dayOffset(days);
  const start = priceAt(points, from);
  const inside = points.filter(([d]) => d > from);
  const series: [string, number][] = start != null ? [[from, start], ...inside] : inside;
  const window30 = dayOffset(30);
  const last30 = points.filter(([d]) => d >= window30);
  const before30 = priceAt(points, window30);
  const candidates: [string, number][] = before30 != null ? [[window30, before30], ...last30] : last30;
  const low = candidates.reduce<[string, number] | null>((m, x) => (!m || x[1] < m[1] ? x : m), null);
  const high = candidates.reduce<[string, number] | null>((m, x) => (!m || x[1] > m[1] ? x : m), null);
  return { series, low30: low, high30: high, points: points.length, since: load().since };
}

export type Drop = { p: Product; before: number; now: number; pct: number };

export function weeklyDrops(days = 7, limit = 60): Drop[] {
  const items = load().items;
  const ref = dayOffset(days);
  const out: Drop[] = [];
  for (const p of getCatalog().products) {
    if (p.inStockCount < 2 || p.minPrice == null || !p.images.length) continue;
    const pts = items[p.id];
    if (!pts || pts.length < 2) continue;
    const before = priceAt(pts, ref);
    if (before == null || before <= 0) continue;
    const pct = ((before - p.minPrice) * 100) / before;
    if (pct >= 3 && before - p.minPrice >= 0.5 && pct < 60) out.push({ p, before, now: p.minPrice, pct });
  }
  return out.sort((a, b) => b.p.inStockCount - a.p.inStockCount || b.pct - a.pct).slice(0, limit);
}

export type SocialDrop = { p: Product; before: number; now: number; pct: number; shop: string };

export function socialDrops(n: number): SocialDrop[] {
  const since = load().since;
  const days = since ? Math.max(1, Math.min(7, Math.floor((Date.now() - new Date(since).getTime()) / 86400000))) : 7;
  const perBrand = new Set<string>();
  const out: SocialDrop[] = [];
  const push = (d: SocialDrop) => {
    if (out.length >= n || /coffret|pack|offert|\+|lot/i.test(d.p.title) || d.p.inStockCount < 3) return;
    const b = d.p.brandSlug || d.p.id;
    if (perBrand.has(b) || out.some((x) => x.p.id === d.p.id)) return;
    perBrand.add(b);
    out.push(d);
  };
  for (const d of weeklyDrops(days, 200)) push({ p: d.p, before: d.before, now: d.now, pct: d.pct, shop: d.p.offers.find((o) => o.inStock)?.shop ?? "" });
  for (const x of promos(300)) if (x.pct <= 50) push({ p: x.p, before: x.offer.regular!, now: x.offer.price, pct: x.pct, shop: x.offer.shop });
  return out;
}
