import { NextResponse } from "next/server";
import { getPartner, getSubscription, hasProAccess, opportunities, positioning } from "@/lib/partner";
import { fmt, getProductById, getShop } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const SIGNED_NUM = /^\s*-\d+(?:[.,]\d+)?\s*$/;

const cell = (v: string | number | null | undefined) => {
  const raw = v == null ? "" : String(v);
  const s = typeof v === "string" && /^\s*[=+@-]/.test(raw) && !SIGNED_NUM.test(raw) ? "'" + raw : raw;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const ar = lang === "ar";
  const url = new URL(req.url);
  const partner = await getPartner();
  if (!partner) return NextResponse.redirect(new URL(ar ? "/ar/espace-para/connexion" : "/espace-para/connexion", url.origin));
  const requested = url.searchParams.get("shop");
  const shop = requested ? partner.shops.find((s) => s.id === requested) : partner.shops[0];
  if (!shop) return new NextResponse("Forbidden", { status: 403 });
  const sub = await getSubscription(partner.supabase, shop.id);
  if (!hasProAccess(sub)) return NextResponse.redirect(new URL(`${ar ? "/ar" : ""}/espace-para/abonnement?shop=${encodeURIComponent(shop.id)}&locked=1`, url.origin));
  const type = url.searchParams.get("type") === "opportunites" ? "opportunites" : "prix";
  const lines: (string | number | null)[][] = [];
  if (type === "prix") {
    const pos = positioning(shop.id);
    lines.push(
      ar
        ? ["الحالة", "EAN", "الماركة", "المنتج", "سعرك (د.ت)", "الأرخص عند غيرك (د.ت)", "أرخص بارا", "الفرق (د.ت)", "السعر المقترح (د.ت)", "عدد البارات", "رابطك", "رابط Paramini"]
        : ["Statut", "EAN", "Marque", "Produit", "Votre prix (DT)", "Moins cher ailleurs (DT)", "Para la moins chère", "Écart (DT)", "Prix suggéré (DT)", "Paras", "Votre fiche", "Fiche Paramini"],
    );
    const mineUrl = (id: string) => getProductOffer(id, shop.id);
    for (const l of pos.losses) {
      lines.push([ar ? "للمراجعة" : "À ajuster", l.p.ean, l.p.brand, l.p.title, fmt(l.mine), fmt(l.other), getShop(l.otherShop)?.name ?? l.otherShop, fmt(l.diff), fmt(Math.max(0, Math.floor((l.other - 0.1) * 10) / 10)), l.competitors + 1, mineUrl(l.p.id), `${SITE_URL}${ar ? "/ar" : ""}/produit/${l.p.slug}`]);
    }
    for (const l of pos.wins) {
      const room = Math.floor((l.other - 0.1) * 10) / 10;
      lines.push([ar ? "الأرخص" : "Le moins cher", l.p.ean, l.p.brand, l.p.title, fmt(l.mine), fmt(l.other), getShop(l.otherShop)?.name ?? l.otherShop, fmt(-l.diff), room - l.mine >= 0.5 ? fmt(room) : "", l.competitors + 1, mineUrl(l.p.id), `${SITE_URL}${ar ? "/ar" : ""}/produit/${l.p.slug}`]);
    }
  } else {
    const opp = opportunities(shop.id);
    lines.push(
      ar
        ? ["النوع", "EAN", "الماركة", "المنتج", "أرخص سعر (د.ت)", "عدد البارات المتوفرة", "رابط Paramini"]
        : ["Type", "EAN", "Marque", "Produit", "Prix le plus bas (DT)", "Paras qui l'ont en stock", "Fiche Paramini"],
    );
    for (const p of opp.outOfStock) lines.push([ar ? "نافد عندك" : "En rupture chez vous", p.ean, p.brand, p.title, p.minPrice != null ? fmt(p.minPrice) : "", p.inStockCount, `${SITE_URL}${ar ? "/ar" : ""}/produit/${p.slug}`]);
    for (const p of opp.missing) lines.push([ar ? "غير موجود في الكتالوج" : "Pas dans votre catalogue", p.ean, p.brand, p.title, p.minPrice != null ? fmt(p.minPrice) : "", p.inStockCount, `${SITE_URL}${ar ? "/ar" : ""}/produit/${p.slug}`]);
  }
  const csv = "﻿" + lines.map((r) => r.map(cell).join(";")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  const safeShop = shop.id.replace(/[^a-z0-9_-]/gi, "");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="paramini-${safeShop}-${type}-${date}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

function getProductOffer(id: string, shopId: string) {
  return getProductById(id)?.offers.find((o) => o.shop === shopId)?.url ?? "";
}
