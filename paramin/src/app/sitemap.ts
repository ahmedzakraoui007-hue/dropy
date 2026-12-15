import type { MetadataRoute } from "next";
import { activeShops, brandCategoryCombos, brands, CATEGORY_IDS, getCatalog } from "@/lib/catalog";
import { abs, fullImage } from "@/lib/site";
import { GUIDES } from "@/content/guides";

import { SITEMAP_SIZE as PER } from "@/lib/sitemap-size";

const indexable = () => getCatalog().products.filter((p) => p.shopsCount >= 2);

export async function generateSitemaps() {
  const n = Math.ceil(indexable().length / PER);
  return Array.from({ length: n + 1 }, (_, id) => ({ id }));
}

const entry = (path: string, lastModified: string | undefined, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], images?: string[]) => ({
  url: abs("fr", path),
  lastModified,
  changeFrequency,
  priority,
  alternates: { languages: { fr: abs("fr", path), ar: abs("ar", path), "x-default": abs("fr", path) } },
  ...(images?.length ? { images } : {}),
});

async function entries({ id }: { id: Promise<string> | string }): Promise<MetadataRoute.Sitemap> {
  const n = Number(await id);
  const updated = getCatalog().generatedAt;
  if (n === 0) {
    return [
      entry("/", updated, 1, "daily"),
      entry("/petits-prix", updated, 0.8, "daily"),
      entry("/baisses-de-prix", updated, 0.8, "daily"),
      entry("/guides", updated, 0.7, "weekly"),
      entry("/scanner", updated, 0.6, "monthly"),
      entry("/observatoire", updated, 0.7, "daily"),
      entry("/a-propos", updated, 0.4, "monthly"),
      ...GUIDES.map((g) => entry(`/guide/${g.slug}`, updated, 0.8, "daily")),
      ...activeShops().map(s => entry("/paras/" + s.id, s.crawledAt ?? undefined, 0.7, "daily")),
      entry("/paras", updated, 0.5, "weekly"),
      entry("/marques", updated, 0.6, "weekly"),
      entry("/ajouter-ma-para", updated, 0.3, "monthly"),
      entry("/mentions-legales", updated, 0.1, "yearly"),
      entry("/conditions-utilisation", updated, 0.1, "yearly"),
      entry("/confidentialite", updated, 0.1, "yearly"),
      ...CATEGORY_IDS.filter((c) => c !== "autres").map((c) => entry(`/categorie/${c}`, updated, 0.8, "daily")),
      ...brands()
        .filter((b) => b.count >= 2)
        .map((b) => entry(`/marque/${b.slug}`, updated, 0.6, "daily")),
      ...brandCategoryCombos().map((x) => entry(`/marque/${x.brand}/${x.category}`, updated, 0.7, "daily")),
    ];
  }
  return indexable()
    .slice((n - 1) * PER, n * PER)
    .map((p) => entry(`/produit/${p.slug}`, undefined, p.inStockCount >= 3 ? 0.7 : 0.5, "daily", p.images.slice(0, 1).map((u) => fullImage(u))));
}

export default async function sitemap(params: { id: Promise<string> | string }): Promise<MetadataRoute.Sitemap> {
  const pages = await entries(params);
  return pages.flatMap(page => {
    const arabic = page.alternates?.languages?.ar;
    return arabic ? [page, { ...page, url: String(arabic) }] : [page];
  });
}
