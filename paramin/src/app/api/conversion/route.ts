import { NextResponse } from "next/server";

const PIXEL_HEADERS = { "Content-Type": "image/gif", "Cache-Control": "no-store" };
const NO_STORE = { "Cache-Control": "no-store" };
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const hits = new Map<string, number[]>();

function rateLimited(req: Request, max = 60, windowMs = 60_000) {
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= max) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (!v.some((ts) => now - ts < windowMs)) hits.delete(k);
  }
  return false;
}

type Body = { key?: unknown; click?: unknown; order?: unknown; total?: unknown; items?: unknown; currency?: unknown; cancel?: unknown };

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[^\w.\-#]/g, "").slice(0, max);

async function record(b: Body) {
  if (!b || typeof b !== "object" || Array.isArray(b)) return "invalid";
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) return "not_configured";
  const key = clean(b.key, 64);
  const click = clean(b.click, 40);
  const order = clean(b.order, 64);
  const total = Number(String(b.total ?? "").replace(",", "."));
  const cancel = b.cancel === true || b.cancel === "1" || b.cancel === "true";
  if (!key || !order || (!cancel && (!click || !Number.isFinite(total) || total < 0 || total >= 1000000))) return "invalid";
  if (!cancel && (b.total == null || !String(b.total).trim())) return "invalid";
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/paramin_record_conversion`, {
    method: "POST",
    headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_key: key, p_click: click || "none-0000", p_order: order, p_total: cancel ? 0 : total, p_items: Math.max(0, Math.min(9999, Math.round(Number(b.items) || 0))), p_currency: clean(b.currency, 3) || "TND", p_cancel: cancel }),
    signal: AbortSignal.timeout(6000),
  }).catch(() => null);
  if (!res) return "error";
  if (!res.ok) {
    console.error("paramin_conversion", res.status);
    return "error";
  }
  return String(await res.json());
}

export async function POST(req: Request) {
  if (rateLimited(req)) return NextResponse.json({ status: "rate_limited" }, { status: 429, headers: NO_STORE });
  let body: Body = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "invalid" }, { status: 400, headers: NO_STORE });
  }
  const status = await record(body);
  const code = status === "ok" || status === "cancelled" ? 200 : status === "error" ? 502 : 422;
  return NextResponse.json({ status }, { status: code, headers: NO_STORE });
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  if (sp.has("cancel")) return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
  if (!rateLimited(req)) {
    await record({ key: sp.get("key"), click: sp.get("click"), order: sp.get("order"), total: sp.get("total"), items: sp.get("items"), currency: sp.get("currency") });
  }
  return new NextResponse(PIXEL, { headers: PIXEL_HEADERS });
}
