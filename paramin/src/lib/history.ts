import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { getCatalog, type Product } from "./catalog";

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
