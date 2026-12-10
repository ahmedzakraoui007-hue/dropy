import { NextResponse } from "next/server";
import { getPartner, opportunities, positioning } from "@/lib/partner";
import { fmt, getProductById, getShop } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const cell = (v: string | number | null | undefined) => {
  const raw = v == null ? "" : String(v);
  const s = typeof v === "string" && /^\s*[=+@-]/.test(raw) ? "'" + raw : raw;
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const partner = await getPartner();
  if (!partner) return NextResponse.redirect(new URL("/espace-para/connexion", url.origin));
  const requested = url.searchParams.get("shop");
  const shop = requested ? partner.shops.find((s) => s.id === requested) : partner.shops[0];
  if (!shop) return new NextResponse("Forbidden", { status: 403 });
  const type = url.searchParams.get("type") === "opportunites" ? "opportunites" : "prix";
  const lines: (string | number | null)[][] = [];
  if (type === "prix") {
    const pos = positioning(shop.id);
    lines.push(["Statut", "EAN", "Marque", "Produit", "Votre prix (DT)", "Moins cher ailleurs (DT)", "Para la moins chère", "Écart (DT)", "Prix suggéré (DT)", "Paras", "Votre fiche", "Fiche Paramini"]);
    const mineUrl = (id: string) => getProductOffer(id, shop.id);
    for (const l of pos.losses) {
      lines.push(["À ajuster", l.p.ean, l.p.brand, l.p.title, fmt(l.mine), fmt(l.other), getShop(l.otherShop)?.name ?? l.otherShop, fmt(l.diff), fmt(Math.max(0, Math.floor((l.other - 0.1) * 10) / 10)), l.competitors + 1, mineUrl(l.p.id), `${SITE_URL}/produit/${l.p.slug}`]);
    }
    for (const l of pos.wins) {
      const room = Math.floor((l.other - 0.1) * 10) / 10;
      lines.push(["Le moins cher", l.p.ean, l.p.brand, l.p.title, fmt(l.mine), fmt(l.other), getShop(l.otherShop)?.name ?? l.otherShop, fmt(-l.diff), room - l.mine >= 0.5 ? fmt(room) : "", l.competitors + 1, mineUrl(l.p.id), `${SITE_URL}/produit/${l.p.slug}`]);
    }
  } else {
    const opp = opportunities(shop.id);
    lines.push(["Type", "EAN", "Marque", "Produit", "Prix le plus bas (DT)", "Paras qui l'ont en stock", "Fiche Paramini"]);
    for (const p of opp.outOfStock) lines.push(["En rupture chez vous", p.ean, p.brand, p.title, p.minPrice != null ? fmt(p.minPrice) : "", p.inStockCount, `${SITE_URL}/produit/${p.slug}`]);
    for (const p of opp.missing) lines.push(["Pas dans votre catalogue", p.ean, p.brand, p.title, p.minPrice != null ? fmt(p.minPrice) : "", p.inStockCount, `${SITE_URL}/produit/${p.slug}`]);
  }
  const csv = "﻿" + lines.map((r) => r.map(cell).join(";")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="paramin-${shop.id}-${type}-${date}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

function getProductOffer(id: string, shopId: string) {
  return getProductById(id)?.offers.find((o) => o.shop === shopId)?.url ?? "";
}
