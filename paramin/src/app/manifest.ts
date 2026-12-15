import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Paramini : comparateur de prix parapharmacie",
    short_name: "Paramini",
    description: "Comparez les prix des parapharmacies en Tunisie et scannez un produit pour voir où il est moins cher.",
    start_url: "/?source=pwa",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#067a34",
    lang: "fr-TN",
    icons: [
      { src: "/api/pwa-icon?size=192&v=2", sizes: "192x192", type: "image/png" },
      { src: "/api/pwa-icon?size=512&v=2", sizes: "512x512", type: "image/png" },
      { src: "/api/pwa-icon?size=512&v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{name:"Mes prix suivis",url:"/suivi?source=pwa"},{name:"Mon panier",url:"/favoris?source=pwa"},{ name: "Scanner un produit", short_name: "Scanner", url: "/scanner?source=pwa" }],
  };
}
