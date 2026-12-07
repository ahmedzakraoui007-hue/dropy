import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { productPath, storeUrl } from "@/lib/store-url";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = createAdminClient();
  const { data: stores } = await admin
    .from("stores")
    .select("id, name, slug, custom_domain, custom_domain_status")
    .eq("paramini_listed", true)
    .eq("is_active", true)
    .limit(500);
  const out = [];
  for (const s of stores || []) {
    const domain = s.custom_domain_status === "active" ? s.custom_domain : null;
    const { data: products } = await admin
      .from("store_products")
      .select("id, slug, name, images, selling_price, compare_at_price, stock_quantity, category, gtin, brand")
      .eq("store_id", s.id)
      .eq("is_active", true)
      .limit(5000);
    out.push({
      slug: s.slug,
      name: s.name,
      url: storeUrl(s.slug, "", domain),
      offers: (products || [])
        .filter((p) => Number(p.selling_price) > 0)
        .map((p) => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          gtin: p.gtin,
          price: Number(p.selling_price),
          compareAt: p.compare_at_price == null ? null : Number(p.compare_at_price),
          inStock: p.stock_quantity === null || Number(p.stock_quantity) > 0,
          url: storeUrl(s.slug, productPath(p), domain),
          image: Array.isArray(p.images) && p.images[0] && !String(p.images[0]).includes("placeholder") ? p.images[0] : null,
          category: p.category,
        })),
    });
  }
  return NextResponse.json({ generatedAt: new Date().toISOString(), stores: out }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
