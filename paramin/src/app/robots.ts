import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { NOINDEX, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (NOINDEX) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const n = Math.ceil(getCatalog().products.filter((p) => p.shopsCount >= 2).length / 5000);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/go/", "/api/", "/recherche", "/ar/recherche", "/espace-para", "/ar/espace-para"] }],
    sitemap: Array.from({ length: n + 1 }, (_, i) => `${SITE_URL}/sitemap/${i}.xml`),
    host: SITE_URL,
  };
}
