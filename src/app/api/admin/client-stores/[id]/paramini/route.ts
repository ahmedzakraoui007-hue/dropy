import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";

const PARAMINI = (process.env.PARAMINI_URL || "https://paramini.tn").replace(/\/$/, "");

type Item = { name: string; brand: string | null; gtin: string | null; category: string | null; price: number; images: string[] };

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(["admin"]);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const admin = createAdminClient();
  const { data: store } = await admin.from("stores").select("id").eq("id", id).maybeSingle();
  if (!store) return NextResponse.json({ error: "Boutique introuvable" }, { status: 404 });
  const body = await req.json().catch(() => ({}));

  if (body.action === "lookup") {
    const lines = Array.isArray(body.lines) ? body.lines.slice(0, 300) : [];
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.PARAMINI_LOOKUP_KEY) headers["x-paramini-key"] = process.env.PARAMINI_LOOKUP_KEY;
    const res = await fetch(`${PARAMINI}/api/lookup`, { method: "POST", headers, body: JSON.stringify({ lines }), signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (!res?.ok) return NextResponse.json({ error: "Catalogue Paramini indisponible" }, { status: 502 });
    return NextResponse.json(await res.json());
  }

  if (body.action === "import") {
    const items: Item[] = (Array.isArray(body.items) ? body.items : []).slice(0, 300);
    const withImages = body.withImages === true;
    const rows = items
      .filter((i) => i && String(i.name || "").trim() && Number(i.price) > 0)
      .map((i) => ({
        store_id: id,
        name: String(i.name).trim().slice(0, 200),
        description: "",
        images: withImages && Array.isArray(i.images) && i.images.length ? i.images.slice(0, 4) : ["/placeholder-product.jpg"],
        selling_price: Math.round(Number(i.price) * 1000) / 1000,
        stock_quantity: null,
        category: i.category ? String(i.category).slice(0, 80) : null,
        gtin: i.gtin && /^\d{8,14}$/.test(String(i.gtin)) ? String(i.gtin) : null,
        brand: i.brand ? String(i.brand).slice(0, 80) : null,
        is_dropship: false,
        source: "own",
        is_active: true,
      }));
    if (!rows.length) return NextResponse.json({ error: "Aucun produit à importer" }, { status: 400 });
    const { error } = await admin.from("store_products").insert(rows);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ imported: rows.length });
  }

  if (body.action === "listed") {
    const { error } = await admin.from("stores").update({ paramini_listed: body.listed === true }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ listed: body.listed === true });
  }

  return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
}
