import { metricPages, monthlySales } from "./partner-metrics";
import { getCatalog, getProductById, getShop, search, type Offer, type Product } from "./catalog";
import { supabaseConfigured, supabaseServer } from "./supabase";

export type PartnerShop = { id: string; name: string };

export async function getPartner() {
  if (!supabaseConfigured()) return null;
  const supabase = await supabaseServer();
  const devShop = process.env.NODE_ENV === "development" ? process.env.PARAMIN_DEV_PARTNER : undefined;
  if (devShop) return { supabase, user: { email: `dev · ${devShop}` }, shops: [{ id: devShop, name: getShop(devShop)?.name ?? devShop }] };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase.from("paramin_partners").select("shop").eq("user_id", auth.user.id).order("shop");
  const shops: PartnerShop[] = (data || []).map((r: { shop: string }) => ({ id: r.shop, name: getShop(r.shop)?.name ?? r.shop }));
  return { supabase, user: auth.user, shops };
}

export type Line = { p: Product; mine: number; other: number; otherShop: string; competitors: number; diff: number };

export function positioning(shopId: string) {
  const c = getCatalog();
  let listed = 0, inStock = 0, compared = 0, cheapest = 0, priciest = 0;
  const losses: Line[] = [];
  const wins: Line[] = [];
  const middle: Line[] = [];
  for (const p of c.products) {
    const mineOffer = p.offers.find((o) => o.shop === shopId);
    if (!mineOffer) continue;
    listed++;
    if (!mineOffer.inStock) continue;
    inStock++;
    const others = p.offers.filter((o) => o.inStock && o.shop !== shopId);
    if (!others.length) continue;
    compared++;
    const best = others[0];
    const worst = others[others.length - 1];
    if (mineOffer.price <= best.price) {
      cheapest++;
      wins.push({ p, mine: mineOffer.price, other: best.price, otherShop: best.shop, competitors: others.length, diff: best.price - mineOffer.price });
    } else {
      if (mineOffer.price >= worst.price) priciest++;
      (mineOffer.price >= worst.price ? losses : middle).push({ p, mine: mineOffer.price, other: best.price, otherShop: best.shop, competitors: others.length, diff: mineOffer.price - best.price });
    }
  }
  const sane = (l: Line) => l.diff > 0.05 && l.mine / Math.max(l.other, 0.001) < 2 && l.other / Math.max(l.mine, 0.001) < 2;
  const byImpact = (a: Line, b: Line) => b.competitors - a.competitors || b.diff - a.diff;
  return {
    listed,
    inStock,
    compared,
    cheapest,
    priciest,
    losses: [...losses, ...middle].filter(sane).sort(byImpact),
    wins: wins.filter(sane).sort(byImpact),
  };
}

export function opportunities(shopId: string) {
  const c = getCatalog();
  const missing: Product[] = [];
  const outOfStock: Product[] = [];
  for (const p of c.products) {
    const mine = p.offers.find((o) => o.shop === shopId);
    if (!mine) {
      if (p.inStockCount >= 4 && p.images.length && !/coffret|pack|offert|\+/i.test(p.title)) missing.push(p);
    } else if (!mine.inStock && p.inStockCount >= 2) outOfStock.push(p);
  }
  const rank = (a: Product, b: Product) => b.inStockCount - a.inStockCount || b.shopsCount - a.shopsCount;
  return { missing: missing.sort(rank), outOfStock: outOfStock.sort(rank) };
}

export type ClickRow = { click_id: string; created_at: string; product_id: string; product_title: string | null; price: number | null };

export async function clickStats(supabase: Awaited<ReturnType<typeof supabaseServer>>, shopId: string) {
  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  const data = await metricPages((start, end) => supabase.from("paramin_clicks").select("click_id, created_at, product_id, product_title, price").eq("shop", shopId).gte("created_at", since).order("created_at", { ascending: false }).order("click_id").range(start, end));
  const rows = (data || []) as ClickRow[];
  const days: { day: string; n: number }[] = [];
  const fmtDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });
  for (let i = 29; i >= 0; i--) days.push({ day: fmtDay(new Date(Date.now() - i * 86400000)), n: 0 });
  const idx = new Map(days.map((d, i) => [d.day, i]));
  const products = new Map<string, { id: string; title: string; n: number; value: number }>();
  let last7 = 0, prev7 = 0, value30 = 0;
  const now = Date.now();
  for (const r of rows) {
    const t = new Date(r.created_at).getTime();
    const i = idx.get(fmtDay(new Date(r.created_at)));
    if (i != null) days[i].n++;
    if (now - t < 7 * 86400000) last7++;
    else if (now - t < 14 * 86400000) prev7++;
    value30 += Number(r.price || 0);
    const e = products.get(r.product_id) || { id: r.product_id, title: r.product_title || r.product_id, n: 0, value: 0 };
    e.n++;
    e.value += Number(r.price || 0);
    products.set(r.product_id, e);
  }
  return { clickIds: rows.map(r => r.click_id), total30: rows.length, last7, prev7, value30, days, top: [...products.values()].sort((a, b) => b.n - a.n).slice(0, 10) };
}

export type Settings = { shop: string; partner: boolean; free_shipping_from: number | null; phone: string | null; excluded_products: string[]; followed: string[]; shipping_fee: number | null };

export async function getSettings(supabase: Awaited<ReturnType<typeof supabaseServer>>, shopId: string): Promise<Settings> {
  const { data } = await supabase.from("paramin_shop_settings").select("*").eq("shop", shopId).maybeSingle();
  const d = (data || {}) as Partial<Settings>;
  return { shop: shopId, partner: Boolean(d.partner), free_shipping_from: d.free_shipping_from ?? null, phone: d.phone ?? null, excluded_products: d.excluded_products || [], followed: Array.isArray(d.followed) ? d.followed : [], shipping_fee: d.shipping_fee ?? null };
}

type Pair = { p: Product; mine: Offer; others: Offer[] };

function comparedPairs(shopId: string): Pair[] {
  const out: Pair[] = [];
  for (const p of getCatalog().products) {
    const mine = p.offers.find((o) => o.shop === shopId && o.inStock);
    if (!mine) continue;
    const others = p.offers.filter((o) => o.inStock && o.shop !== shopId);
    if (!others.length) continue;
    const best = Math.min(...others.map((o) => o.price));
    if (best <= 0 || mine.price / best > 2 || best / mine.price > 2) continue;
    out.push({ p, mine, others });
  }
  return out;
}

export function competitiveness(shopId: string) {
  const pairs = comparedPairs(shopId);
  if (!pairs.length) return { score: 0, n: 0, within: 0 };
  const within = pairs.filter(({ mine, others }) => mine.price <= Math.min(...others.map((o) => o.price)) * 1.02).length;
  return { score: Math.round((within * 100) / pairs.length), n: pairs.length, within };
}

export type BreakdownRow = { key: string; label: string; n: number; cheapest: number; priciest: number; gapPct: number };

export function breakdown(shopId: string, by: "brand" | "category"): BreakdownRow[] {
  const m = new Map<string, BreakdownRow & { gapSum: number }>();
  for (const { p, mine, others } of comparedPairs(shopId)) {
    const key = by === "brand" ? p.brandSlug : p.category;
    if (!key) continue;
    const label = by === "brand" ? p.brand || key : key;
    const best = Math.min(...others.map((o) => o.price));
    const worst = Math.max(...others.map((o) => o.price));
    const e = m.get(key) || { key, label, n: 0, cheapest: 0, priciest: 0, gapPct: 0, gapSum: 0 };
    e.n++;
    if (mine.price <= best) e.cheapest++;
    if (mine.price >= worst && mine.price > best) e.priciest++;
    e.gapSum += ((mine.price - best) / best) * 100;
    m.set(key, e);
  }
  return [...m.values()]
    .filter((e) => e.n >= 3)
    .map(({ gapSum, ...e }) => ({ ...e, gapPct: Math.round((gapSum / e.n) * 10) / 10 }))
    .sort((a, b) => b.n - a.n);
}

export type CompetitorRow = { shop: string; name: string; common: number; theyCheaper: number; youCheaper: number; diffPct: number };

export function competitorsOf(shopId: string): CompetitorRow[] {
  const m = new Map<string, CompetitorRow & { diffSum: number }>();
  for (const { mine, others } of comparedPairs(shopId)) {
    for (const o of others) {
      const e = m.get(o.shop) || { shop: o.shop, name: getShop(o.shop)?.name ?? o.shop, common: 0, theyCheaper: 0, youCheaper: 0, diffPct: 0, diffSum: 0 };
      e.common++;
      if (o.price < mine.price - 0.0005) e.theyCheaper++;
      else if (o.price > mine.price + 0.0005) e.youCheaper++;
      e.diffSum += ((o.price - mine.price) / mine.price) * 100;
      m.set(o.shop, e);
    }
  }
  return [...m.values()].map(({ diffSum, ...e }) => ({ ...e, diffPct: Math.round((diffSum / e.common) * 10) / 10 })).sort((a, b) => b.common - a.common);
}

export function versus(shopId: string, otherId: string) {
  const rows: { p: Product; mine: Offer; theirs: Offer; diff: number }[] = [];
  for (const { p, mine, others } of comparedPairs(shopId)) {
    const theirs = others.find((o) => o.shop === otherId);
    if (theirs && theirs.price < mine.price - 0.0005) rows.push({ p, mine, theirs, diff: mine.price - theirs.price });
  }
  return rows.sort((a, b) => b.diff - a.diff);
}

export type AlertKind = "undercut" | "drop" | "rise" | "outOfStock";
export type Alert = { kind: AlertKind; p: Product; shop: string; oldPrice: number | null; newPrice: number | null; mine: number; at: string };

export async function alerts(supabase: Awaited<ReturnType<typeof supabaseServer>>, shopId: string, days = 14) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data } = await supabase
    .from("paramin_price_changes")
    .select("product_id, shop, old_price, new_price, old_in_stock, new_in_stock, changed_at")
    .contains("also_sold_by", [shopId])
    .neq("shop", shopId)
    .gte("changed_at", since)
    .order("changed_at", { ascending: false })
    .limit(3000);
  const seen = new Set<string>();
  const out: Alert[] = [];
  for (const r of (data || []) as { product_id: string; shop: string; old_price: number | null; new_price: number | null; old_in_stock: boolean; new_in_stock: boolean; changed_at: string }[]) {
    const k = `${r.product_id}|${r.shop}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const p = getProductById(r.product_id);
    const mine = p?.offers.find((o) => o.shop === shopId && o.inStock);
    if (!p || !mine) continue;
    const oldP = r.old_price == null || !r.old_in_stock ? null : Number(r.old_price);
    const newP = r.new_price == null ? null : Number(r.new_price);
    let kind: AlertKind | null = null;
    if (r.old_in_stock && !r.new_in_stock) kind = "outOfStock";
    else if (r.new_in_stock && newP != null && newP < mine.price - 0.0005 && (oldP == null || oldP >= mine.price - 0.0005)) kind = "undercut";
    else if (r.new_in_stock && r.old_in_stock && newP != null && oldP != null && newP < oldP) kind = "drop";
    else if (r.new_in_stock && r.old_in_stock && newP != null && oldP != null && newP > oldP) kind = "rise";
    if (kind) out.push({ kind, p, shop: r.shop, oldPrice: oldP, newPrice: newP, mine: mine.price, at: r.changed_at });
  }
  const group = (k: AlertKind) => out.filter((a) => a.kind === k);
  return { undercut: group("undercut"), drop: group("drop"), rise: group("rise"), outOfStock: group("outOfStock"), total: out.length };
}

export type Subscription = { shop: string; status: "trial" | "active" | "expired" | "free"; trial_ends_at: string | null; paid_until: string | null; price_year: number; commission_pct: number; tracking_key: string };

export async function getSubscription(supabase: Awaited<ReturnType<typeof supabaseServer>>, shopId: string): Promise<Subscription | null> {
  const { data, error } = await supabase.from("paramin_subscriptions").select("shop, status, trial_ends_at, paid_until, price_year, commission_pct, tracking_key").eq("shop", shopId).maybeSingle();
  if (error || !data) return null;
  return { ...(data as Subscription), price_year: Number(data.price_year), commission_pct: Number(data.commission_pct) };
}

export function subscriptionState(s: Subscription | null) {
  if (!s) return { kind: "none" as const, daysLeft: 0 };
  if (s.status === "free") return { kind: "free" as const, daysLeft: 0 };
  const now = Date.now();
  if (s.status === "active" && s.paid_until && new Date(s.paid_until).getTime() + 86400000 > now) return { kind: "active" as const, daysLeft: Math.ceil((new Date(s.paid_until).getTime() + 86400000 - now) / 86400000) };
  if (s.status === "trial" && s.trial_ends_at && new Date(s.trial_ends_at).getTime() > now) return { kind: "trial" as const, daysLeft: Math.ceil((new Date(s.trial_ends_at).getTime() - now) / 86400000) };
  return { kind: "expired" as const, daysLeft: 0 };
}

export function hasProAccess(s: Subscription | null) {
  const st = subscriptionState(s);
  return st.kind === "active" || st.kind === "trial" || (st.kind === "none" && process.env.NODE_ENV === "development" && Boolean(process.env.PARAMIN_DEV_PARTNER));
}

export type ConversionRow = { currency: string; click_id: string; created_at: string; order_ref: string; total: number; items: number | null; product_id: string | null; cancelled: boolean };

export async function conversionStats(supabase: Awaited<ReturnType<typeof supabaseServer>>, shopId: string, pct: number) {
  const since = new Date(Date.now() - 90 * 86400000).toISOString();
  const data = await metricPages((start, end) => supabase.from("paramin_conversions").select("currency, click_id, created_at, order_ref, total, items, product_id, cancelled").eq("shop", shopId).gte("created_at", since).order("created_at", { ascending: false }).order("order_ref").range(start, end));
  const rows = ((data || []) as ConversionRow[]).map((r) => ({ ...r, total: Number(r.total) }));
  return monthlySales(rows, pct);
}


type Sb = Awaited<ReturnType<typeof supabaseServer>>;
const tunisDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Tunis" });

export async function visibility(supabase: Sb, shopId: string, days: number) {
  const now = Date.now();
  const from = tunisDay(new Date(now - (days * 2 - 1) * 86400000));
  const split = tunisDay(new Date(now - (days - 1) * 86400000));
  const { data: imp } = await supabase.from("paramin_impressions_daily").select("day, product_id, n, pos_sum").eq("shop", shopId).gte("day", from).limit(50000);
  const { data: clk } = await supabase.from("paramin_clicks").select("created_at, product_id").eq("shop", shopId).gte("created_at", new Date(now - days * 2 * 86400000).toISOString()).limit(50000);
  const cur = { imp: 0, pos: 0, clicks: 0 };
  const prev = { imp: 0, pos: 0, clicks: 0 };
  const byProduct = new Map<string, { imp: number; pos: number; clicks: number }>();
  const prevCat = new Map<string, number>();
  for (const r of (imp || []) as { day: string; product_id: string; n: number; pos_sum: number }[]) {
    if (r.day >= split) {
      cur.imp += r.n;
      cur.pos += r.pos_sum;
      const e = byProduct.get(r.product_id) || { imp: 0, pos: 0, clicks: 0 };
      e.imp += r.n;
      e.pos += r.pos_sum;
      byProduct.set(r.product_id, e);
    } else {
      prev.imp += r.n;
      prev.pos += r.pos_sum;
    }
  }
  const splitTs = new Date(now - days * 86400000).getTime();
  for (const r of (clk || []) as { created_at: string; product_id: string }[]) {
    if (new Date(r.created_at).getTime() >= splitTs) {
      cur.clicks++;
      const e = byProduct.get(r.product_id) || { imp: 0, pos: 0, clicks: 0 };
      e.clicks++;
      byProduct.set(r.product_id, e);
    } else {
      prev.clicks++;
      const p = getProductById(r.product_id);
      if (p) prevCat.set(p.category, (prevCat.get(p.category) || 0) + 1);
    }
  }
  const best = new Map<string, { mine: number; best: number }>();
  for (const { p, mine, others } of comparedPairs(shopId)) best.set(p.id, { mine: mine.price, best: Math.min(...others.map((o) => o.price)) });
  const cats = new Map<string, { key: string; imp: number; pos: number; clicks: number; prevClicks: number; compared: number; cheapest: number }>();
  const products: { p: Product; imp: number; clicks: number; pos: number; mine: number | null; best: number | null }[] = [];
  for (const [id, e] of byProduct) {
    const p = getProductById(id);
    if (!p) continue;
    const c = cats.get(p.category) || { key: p.category, imp: 0, pos: 0, clicks: 0, prevClicks: prevCat.get(p.category) || 0, compared: 0, cheapest: 0 };
    c.imp += e.imp;
    c.pos += e.pos;
    c.clicks += e.clicks;
    const b = best.get(id);
    if (b) {
      c.compared++;
      if (b.mine <= b.best) c.cheapest++;
    }
    cats.set(p.category, c);
    products.push({ p, imp: e.imp, clicks: e.clicks, pos: e.imp ? e.pos / e.imp : 0, mine: b?.mine ?? p.offers.find((o) => o.shop === shopId)?.price ?? null, best: b?.best ?? null });
  }
  for (const [key, n] of prevCat) if (!cats.has(key)) cats.set(key, { key, imp: 0, pos: 0, clicks: 0, prevClicks: n, compared: 0, cheapest: 0 });
  const kpi = (x: typeof cur) => ({ imp: x.imp, clicks: x.clicks, ctr: x.imp ? (x.clicks * 100) / x.imp : 0, pos: x.imp ? x.pos / x.imp : 0 });
  return {
    cur: kpi(cur),
    prev: kpi(prev),
    categories: [...cats.values()].map((c) => ({ ...c, ctr: c.imp ? (c.clicks * 100) / c.imp : 0, avgPos: c.imp ? c.pos / c.imp : 0 })).sort((a, b) => b.imp - a.imp || b.clicks - a.clicks),
    products: products.sort((a, b) => b.imp - a.imp || b.clicks - a.clicks),
    impressionsByProduct: new Map([...byProduct].map(([k, v]) => [k, v.imp])),
  };
}

export async function trends(supabase: Sb, shopId: string, days = 7) {
  const now = Date.now();
  const split = tunisDay(new Date(now - (days - 1) * 86400000));
  const from = tunisDay(new Date(now - (days * 2 - 1) * 86400000));
  const { data } = await supabase.from("paramin_search_daily").select("day, q, n, results").gte("day", from).limit(50000);
  const m = new Map<string, { q: string; n: number; prev: number; results: number }>();
  let total = 0, zero = 0;
  for (const r of (data || []) as { day: string; q: string; n: number; results: number }[]) {
    const e = m.get(r.q) || { q: r.q, n: 0, prev: 0, results: r.results };
    if (r.day >= split) {
      e.n += r.n;
      e.results = r.results;
      total += r.n;
      if (!r.results) zero += r.n;
    } else e.prev += r.n;
    m.set(r.q, e);
  }
  const rows = [...m.values()].filter((e) => e.n > 0);
  const top = rows.sort((a, b) => b.n - a.n).slice(0, 50).map((e) => ({ ...e, mine: search({ q: e.q, shop: shopId, perPage: 1 }).total, all: search({ q: e.q, perPage: 1 }).total }));
  const unmet = rows.filter((e) => !e.results).sort((a, b) => b.n - a.n).slice(0, 30);
  const missing = top.filter((e) => e.all > 0 && e.mine === 0).slice(0, 20);
  return { total, unique: rows.length, zeroPct: total ? Math.round((zero * 1000) / total) / 10 : 0, top, unmet, missing };
}

export type DailyRow = { day: string; compared: number; cheapest: number; within2: number; close5: number; above30: number; avg_gap: number };

export async function history(supabase: Sb, shopId: string, days = 30): Promise<DailyRow[]> {
  const { data } = await supabase.from("paramin_shop_daily").select("day, compared, cheapest, within2, close5, above30, avg_gap").eq("shop", shopId).gte("day", tunisDay(new Date(Date.now() - days * 86400000))).order("day");
  return ((data || []) as DailyRow[]).map((r) => ({ ...r, avg_gap: Number(r.avg_gap) }));
}

export function priceDistribution(shopId: string) {
  let cheapest = 0, close = 0, above = 0, far = 0, gapSum = 0;
  const pairs = comparedPairs(shopId);
  for (const { mine, others } of pairs) {
    const best = Math.min(...others.map((o) => o.price));
    const gap = ((mine.price - best) / best) * 100;
    gapSum += Math.max(0, gap);
    if (mine.price <= best) cheapest++;
    else if (gap <= 5) close++;
    else if (gap <= 30) above++;
    else far++;
  }
  return { n: pairs.length, cheapest, close, above, far, avgGap: pairs.length ? Math.round((gapSum / pairs.length) * 10) / 10 : 0 };
}

export type Headroom = { p: Product; mine: number; next: number; nextShop: string; possible: number; gain: number; competitors: number };

const roundDown = (v: number) => Math.floor(v * 10) / 10;

export function marginRoom(shopId: string) {
  const room: Headroom[] = [];
  const solo: { p: Product; mine: number; listedBy: number }[] = [];
  for (const p of getCatalog().products) {
    const mine = p.offers.find((o) => o.shop === shopId && o.inStock);
    if (!mine) continue;
    const listed = p.offers.filter((o) => o.shop !== shopId);
    const others = listed.filter((o) => o.inStock).sort((a, b) => a.price - b.price);
    if (!others.length) {
      if (listed.length) solo.push({ p, mine: mine.price, listedBy: listed.length });
      continue;
    }
    const next = others[0];
    if (next.price <= mine.price || next.price / mine.price > 1.25 || /coffret|trousse|pack|kit|lot de|offert|\+/i.test(p.title)) continue;
    const possible = roundDown(next.price - 0.1);
    const gain = possible - mine.price;
    if (gain < Math.max(0.5, mine.price * 0.03)) continue;
    room.push({ p, mine: mine.price, next: next.price, nextShop: next.shop, possible, gain, competitors: others.length });
  }
  room.sort((a, b) => b.gain - a.gain);
  solo.sort((a, b) => b.listedBy - a.listedBy);
  return { room, solo, total: room.reduce((a, r) => a + r.gain, 0) };
}

export type Promo = { p: Product; shop: string; price: number; regular: number; pct: number; mine: number | null; others: number };
export type Campaign = { shop: string; brand: string; items: { p: Product; old: number; now: number; pct: number; mine: number | null }[]; avg: number };

export async function competitorPromos(supabase: Sb, shopId: string, days = 14) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data } = await supabase
    .from("paramin_price_changes")
    .select("product_id, shop, old_price, new_price, old_in_stock, new_in_stock, changed_at")
    .contains("also_sold_by", [shopId])
    .neq("shop", shopId)
    .gte("changed_at", since)
    .order("changed_at", { ascending: false })
    .limit(5000);
  const seen = new Set<string>();
  const groups = new Map<string, Campaign>();
  for (const r of (data || []) as { product_id: string; shop: string; old_price: number | null; new_price: number | null; old_in_stock: boolean; new_in_stock: boolean }[]) {
    const k = `${r.product_id}|${r.shop}`;
    if (seen.has(k)) continue;
    seen.add(k);
    if (!r.old_in_stock || !r.new_in_stock || r.old_price == null || r.new_price == null) continue;
    const old = Number(r.old_price), now = Number(r.new_price);
    const pct = ((old - now) * 100) / old;
    if (pct < 8 || pct > 60) continue;
    const p = getProductById(r.product_id);
    const offer = p?.offers.find((o) => o.shop === r.shop);
    if (!p || !offer?.inStock || Math.abs(offer.price - now) > 0.01) continue;
    const mine = p.offers.find((o) => o.shop === shopId);
    if (!mine) continue;
    const brand = p.brand || "—";
    const g = groups.get(`${r.shop}|${brand}`) || { shop: r.shop, brand, items: [], avg: 0 };
    g.items.push({ p, old, now, pct, mine: mine.inStock ? mine.price : null });
    groups.set(`${r.shop}|${brand}`, g);
  }
  const campaigns = [...groups.values()].map((g) => ({ ...g, avg: g.items.reduce((a, x) => a + x.pct, 0) / g.items.length })).sort((a, b) => b.items.length - a.items.length || b.avg - a.avg);
  const beatsYou: Promo[] = [];
  for (const p of getCatalog().products) {
    const mine = p.offers.find((o) => o.shop === shopId && o.inStock);
    if (!mine) continue;
    let pick: Promo | null = null;
    let count = 0;
    for (const o of p.offers) {
      if (o.shop === shopId || !o.inStock || !o.regular || o.price >= mine.price) continue;
      const pct = ((o.regular - o.price) * 100) / o.regular;
      if (pct < 15 || pct > 60) continue;
      count++;
      if (!pick || o.price < pick.price) pick = { p, shop: o.shop, price: o.price, regular: o.regular, pct, mine: mine.price, others: 0 };
    }
    if (pick) beatsYou.push({ ...pick, others: count - 1 });
  }
  beatsYou.sort((a, b) => b.p.inStockCount - a.p.inStockCount || b.pct - a.pct);
  return { campaigns, beatsYou };
}

export type ChangeRow = { shop: string; old_price: number | null; new_price: number | null; old_in_stock: boolean | null; new_in_stock: boolean | null; changed_at: string };

export async function productChanges(supabase: Sb, productId: string, shopId?: string, days = 30) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  let query = supabase
    .from("paramin_price_changes")
    .select("shop, old_price, new_price, old_in_stock, new_in_stock, changed_at, also_sold_by")
    .eq("product_id", productId)
    .gte("changed_at", since)
    .order("changed_at", { ascending: false })
    .limit(200);
  const { data } = await query;
  const rows = (data || []) as (ChangeRow & { also_sold_by?: string[] })[];
  if (!shopId) return rows as ChangeRow[];
  return rows.filter((r) => r.shop === shopId || (Array.isArray(r.also_sold_by) && r.also_sold_by.includes(shopId))) as ChangeRow[];
}

export type MyRow = { p: Product; mine: number; status: "first" | "behind" | "solo" | "out"; rank: number; of: number; gapPct: number };

export function myProducts(shopId: string): MyRow[] {
  const out: MyRow[] = [];
  for (const p of getCatalog().products) {
    const mine = p.offers.find((o) => o.shop === shopId);
    if (!mine) continue;
    const others = p.offers.filter((o) => o.inStock && o.shop !== shopId).map((o) => o.price).sort((a, b) => a - b);
    if (!mine.inStock) {
      out.push({ p, mine: mine.price, status: "out", rank: 0, of: others.length, gapPct: 0 });
      continue;
    }
    if (!others.length) {
      out.push({ p, mine: mine.price, status: "solo", rank: 1, of: 1, gapPct: 0 });
      continue;
    }
    const rank = others.filter((v) => v < mine.price - 0.0005).length + 1;
    out.push({ p, mine: mine.price, status: rank === 1 ? "first" : "behind", rank, of: others.length + 1, gapPct: ((mine.price - others[0]) * 100) / others[0] });
  }
  return out.sort((a, b) => b.p.inStockCount - a.p.inStockCount);
}
