import { NextResponse } from "next/server";
import { suggest } from "@/lib/catalog";
import { getT } from "@/lib/i18n";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").slice(0, 80);
  const lang = url.searchParams.get("lang") === "ar" ? "ar" : "fr";
  const data = suggest(q, getT(lang).t.catNames);
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
}
