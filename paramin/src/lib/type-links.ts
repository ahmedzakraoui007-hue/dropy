import { getGuide, guideShort } from "@/content/guides";
import { guideProducts } from "./catalog";
import { framed } from "./photo-frame";
import { lp, type Lang } from "./site";

export function typeLink(slug: string, lang: Lang) {
  const g = getGuide(slug);
  if (!g) return null;
  const { items } = guideProducts(g.cat, g.match, g.exclude);
  const item = items.find((p) => p.images.length > 1) ?? items.find((p) => p.images.length);
  return item ? { href: lp(lang, `/guide/${slug}`), name: guideShort(g, lang), images: framed(item) } : null;
}
