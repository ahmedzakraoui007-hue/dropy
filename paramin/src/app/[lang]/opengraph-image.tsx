import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/lib/brand";
import { stats } from "@/lib/catalog";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image() {
  const s = stats();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#1d2328", fontFamily: "sans-serif", padding: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="64" height="64" viewBox="0 0 24 24"><path d={MARK_PATH} fill="#067a34" stroke="#067a34" strokeWidth="1.2" strokeLinejoin="round" /></svg>
          <div style={{ fontSize: 48, fontWeight: 600, letterSpacing: -1.5, display: "flex" }}>
            para<span style={{ color: "#067a34" }}>mini</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02 }}>Comparateur de prix</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, color: "#067a34" }}>parapharmacie en Tunisie</div>
          
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 26 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 48, fontWeight: 800 }}>{s.products.toLocaleString("fr-FR")}</span>
            <span style={{ color: "#5f6b76" }}>produits suivis</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 48, fontWeight: 800 }}>{s.shops}</span>
            <span style={{ color: "#5f6b76" }}>parapharmacies</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 48, fontWeight: 800 }}>{s.gap} %</span>
            <span style={{ color: "#5f6b76" }}>d'écart moyen</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
