import { NextResponse } from "next/server";
import { getCatalog, search, type Product } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

const { t } = getT("fr");
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim();
const titleCache = new Map<string, string>();
const titles = (p: Product) => {
  let v = titleCache.get(p.id);
  if (!v) {
    v = ` ${norm(`${p.brand ?? ""} ${p.title}`)} `;
    titleCache.set(p.id, v);
  }
  return v;
};
let eanIndex: { at: string; map: Map<string, Product> } | null = null;

function byEan(ean: string) {
  const c = getCatalog();
  if (!eanIndex || eanIndex.at !== c.generatedAt) {
    const map = new Map<string, Product>();
    for (const p of c.products) if (p.ean) map.set(p.ean.replace(/^0+/, ""), p);
    eanIndex = { at: c.generatedAt, map };
  }
  return eanIndex.map.get(ean.replace(/^0+/, ""));
}

const view = (p: Product) => ({
  id: p.id,
  title: p.title,
  brand: p.brand,
  ean: p.ean,
  size: p.size,
  category: p.category,
  categoryLabel: t.catNames[p.category] || p.category,
  images: p.images,
  minPrice: p.minPrice,
  medianPrice: p.medianPrice,
  shops: p.inStockCount,
  url: `${SITE_URL}/produit/${p.slug}`,
});

export async function POST(req: Request) {
  let lines: unknown = [];
  try {
    lines = (await req.json())?.lines;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (!Array.isArray(lines)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const items = lines
    .map((l) => String(l ?? "").trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, 300)
    .map((line) => {
      const digits = line.replace(/\D/g, "");
      if (/^\d{8,14}$/.test(digits) && digits.length === line.replace(/\s/g, "").length) {
        const p = byEan(digits);
        return { line, match: p ? view(p) : null, alternatives: [] };
      }
      const bundle = (x: Product) => /coffret|pack|offert|lot de|\+/i.test(x.title);
      const wantBundle = /coffret|pack|offert|lot|\+/i.test(line);
      const nl = norm(line);
      const sizeM = nl.replace(/(\d) (ml|g|gr)\b/g, "$1$2").match(/(\d+(?:\.\d+)?)(ml|g|gr)\b/);
      const size = sizeM ? `${Number(sizeM[1])}${sizeM[2] === "gr" ? "g" : sizeM[2]}` : null;
      const words = nl.split(" ").filter((w) => w.length > 1 && !/^\d/.test(w) && !["ml", "gr", "de", "la", "le", "les", "et", "pour"].includes(w));
      const pool = new Map<string, Product>();
      if (words.length) for (const p of getCatalog().products) if (words.every((w) => titles(p).includes(w))) pool.set(p.id, p);
      for (const x of search({ q: line, perPage: 12 }).items) pool.set(x.id, x);
      const found = [...pool.values()]
        .map((x) => ({ x, score: (bundle(x) && !wantBundle ? 30 : 0) - Math.min(x.inStockCount, 20) - (size && x.size === size ? 15 : 0) + (words.every((w) => titles(x).includes(w)) ? 0 : 10) }))
        .sort((a, b) => a.score - b.score)
        .map((r) => r.x)
        .slice(0, 4);
      return { line, match: found[0] ? view(found[0]) : null, alternatives: found.slice(1, 4).map(view) };
    });
  return NextResponse.json({ items, generatedAt: getCatalog().generatedAt });
}
