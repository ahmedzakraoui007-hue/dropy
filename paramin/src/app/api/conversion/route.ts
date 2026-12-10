import { NextResponse } from "next/server";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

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

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: Request) {
  let body: Body = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ status: "invalid" }, { status: 400, headers: CORS });
  }
  const status = await record(body);
  const code = status === "ok" || status === "cancelled" ? 200 : status === "error" ? 502 : 422;
  return NextResponse.json({ status }, { status: code, headers: CORS });
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  if (sp.has("cancel")) return new NextResponse(null, { status: 405, headers: { Allow: "POST" } });
  await record({ key: sp.get("key"), click: sp.get("click"), order: sp.get("order"), total: sp.get("total"), items: sp.get("items"), currency: sp.get("currency") });
  return new NextResponse(PIXEL, { headers: { ...CORS, "Content-Type": "image/gif", "Cache-Control": "no-store" } });
}
