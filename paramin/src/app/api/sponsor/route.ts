import { after, NextResponse } from "next/server";
import { isBot, rpc } from "@/lib/track";

export async function POST(req: Request) {
  if (isBot(req.headers.get("user-agent"))) return new NextResponse(null, { status: 204 });
  const b = await req.json().catch(() => null);
  const id = Number(b?.id);
  const placement = String(b?.placement || "");
  if (!Number.isInteger(id) || id <= 0 || !["home", "category", "guide", "product"].includes(placement)) return new NextResponse(null, { status: 400 });
  after(() => rpc("paramin_track_sponsor", { p_id: id, p_placement: placement, p_click: b?.click === true }).catch(() => {}));
  return new NextResponse(null, { status: 204 });
}
