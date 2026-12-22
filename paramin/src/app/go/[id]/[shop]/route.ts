import { appendFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import { getProductById, getShop } from "@/lib/catalog";
import { isBot } from "@/lib/track";

type Click = { click_id: string; product_id: string; product_title: string; shop: string; price: number; category: string; lang: "fr" | "ar" };

const rootHost = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
};

async function record(click: Click) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (url && key) {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/paramin_clicks`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(click),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) console.error("paramin_clicks", res.status, await res.text());
    return;
  }
  if (process.env.VERCEL) return;
  await appendFile(path.join(process.cwd(), "data", "clicks.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...click }) + "\n").catch(() => {});
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string; shop: string }> }) {
  const { id, shop } = await params;
  const p = getProductById(id);
  const offer = p?.offers.find((o) => o.shop === shop);
  if (!p || !offer) return NextResponse.redirect(new URL("/", req.url));
  if (offer.unverified) {
    const ar = req.headers.get("referer")?.startsWith(new URL("/ar/", req.url).href);
    return NextResponse.redirect(new URL((ar ? "/ar" : "") + "/produit/" + p.slug, req.url));
  }
  let target: URL;
  try {
    target = new URL(offer.url);
  } catch {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if (target.protocol !== "https:" && target.protocol !== "http:") return NextResponse.redirect(new URL("/", req.url));
  const shopHost = getShop(shop)?.url ? rootHost(getShop(shop)!.url) : "";
  const offerHost = target.hostname.replace(/^www\./i, "").toLowerCase();
  if (shopHost && offerHost !== shopHost && !offerHost.endsWith("." + shopHost)) return NextResponse.redirect(new URL("/", req.url));
  const clickId = randomUUID().replace(/-/g, "").slice(0, 20);
  target.searchParams.set("utm_source", "paramin");
  target.searchParams.set("utm_medium", "comparateur");
  target.searchParams.set("utm_campaign", p.category);
  target.searchParams.set("pmclid", clickId);
  let lang: "fr" | "ar" = "fr";
  try {
    const ref = req.headers.get("referer");
    if (ref && /^\/ar(\/|$)/.test(new URL(ref).pathname)) lang = "ar";
  } catch {}
  if (!isBot(req.headers.get("user-agent"))) {
    after(() =>
      record({ click_id: clickId, product_id: p.id, product_title: p.title.slice(0, 300), shop, price: offer.price, category: p.category, lang }).catch((e) => console.error("paramin_clicks", e?.message)),
    );
  }
  return NextResponse.redirect(target, 302);
}
