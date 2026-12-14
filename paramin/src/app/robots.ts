import type { MetadataRoute } from "next";
import { NOINDEX, SITE_URL } from "@/lib/site";

const FILTERS = ["sort", "stock", "brand", "shop", "min", "max", "compare", "cat", "q"];

export default function robots(): MetadataRoute.Robots {
  if (NOINDEX) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      { userAgent: ["GPTBot", "ClaudeBot", "anthropic-ai", "CCBot", "meta-externalagent", "Bytespider", "Amazonbot", "Applebot-Extended", "Google-Extended", "cohere-ai", "Diffbot", "ImagesiftBot", "Omgilibot", "Timpibot"], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: ["/go/", "/api/", "/recherche", "/ar/recherche", "/espace-para", "/ar/espace-para", ...FILTERS.map((k) => `/*?*${k}=`)] },
    ],
    sitemap: SITE_URL + "/sitemap.xml",
    host: SITE_URL,
  };
}
