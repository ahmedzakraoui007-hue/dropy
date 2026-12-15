import { SITEMAP_SIZE } from "@/lib/sitemap-size";
import { getCatalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const n = Math.ceil(getCatalog().products.filter((p) => p.shopsCount >= 2).length / SITEMAP_SIZE);
  const updated = getCatalog().generatedAt;
  const items = Array.from({ length: n + 1 }, (_, i) => `<sitemap><loc>${SITE_URL}/sitemap-${i}.xml</loc><lastmod>${updated}</lastmod></sitemap>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</sitemapindex>`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
