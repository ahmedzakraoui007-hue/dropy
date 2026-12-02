import { appendFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";

export async function GET(req: Request, { params }: { params: Promise<{ id: string; shop: string }> }) {
  const { id, shop } = await params;
  const p = getProductById(id);
  const offer = p?.offers.find((o) => o.shop === shop);
  if (!p || !offer) return NextResponse.redirect(new URL("/", req.url));
  const clickId = randomUUID().replace(/-/g, "").slice(0, 20);
  const target = new URL(offer.url);
  target.searchParams.set("utm_source", "paramin");
  target.searchParams.set("utm_medium", "comparateur");
  target.searchParams.set("utm_campaign", p.category);
  target.searchParams.set("pmclid", clickId);
  try {
    await appendFile(path.join(process.cwd(), "data", "clicks.jsonl"), JSON.stringify({ at: new Date().toISOString(), clickId, product: p.id, shop, price: offer.price }) + "\n");
  } catch {}
  return NextResponse.redirect(target, 302);
}
