import { NextResponse } from "next/server";
import { findByEan } from "@/lib/catalog";

export async function GET(req: Request) {
  const code = (new URL(req.url).searchParams.get("code") || "").slice(0, 20);
  const p = findByEan(code);
  return NextResponse.json(p ? { slug: p.slug, title: p.title } : { slug: null }, { headers: { "Cache-Control": "public, max-age=3600" } });
}
