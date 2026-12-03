import { after, NextResponse } from "next/server";
import { getProductById } from "@/lib/catalog";
import { isBot, rpc } from "@/lib/track";

export async function POST(req: Request) {
  if (isBot(req.headers.get("user-agent"))) return new NextResponse(null, { status: 204 });
  let id = "";
  try {
    id = String((await req.json())?.id || "").slice(0, 16);
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const p = getProductById(id);
  if (!p) return new NextResponse(null, { status: 204 });
  const shown = p.offers.filter((o) => o.inStock).slice(0, 60);
  if (shown.length) after(() => rpc("paramin_track_view", { p_product: p.id, p_shops: shown.map((o) => o.shop), p_positions: shown.map((_, i) => i + 1) }).catch(() => {}));
  return new NextResponse(null, { status: 204 });
}
