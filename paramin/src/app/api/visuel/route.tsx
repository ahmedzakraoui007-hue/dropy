import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { MARK_PATH } from "@/lib/brand";
import { fmt, getShop, stats } from "@/lib/catalog";
import { socialDrops } from "@/lib/history";
import { getT } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const revalidate = 3600;

const fontFile = (weight: number) => path.join(process.cwd(), "node_modules", "@fontsource", "rubik", "files", `rubik-latin-${weight}-normal.woff`);
let cachedFonts: Promise<[Buffer, Buffer, Buffer]> | null = null;
const loadFonts = () => (cachedFonts ??= Promise.all([readFile(fontFile(400)), readFile(fontFile(700)), readFile(fontFile(800))]));
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/-/g, " ").toLowerCase();
const stripBrand = (title: string, brand: string | null) => {
  if (!brand) return title;
  const words = title.split(/\s+/);
  const want = plain(brand).split(/\s+/);
  for (let i = 0; i < Math.min(3, words.length); i++) {
    if (want.every((w, k) => plain(words[i + k] ?? "") === w)) return words.slice(i + want.length).join(" ") || title;
  }
  return title;
};
const tidy = (s: string) => {
  const letters = s.replace(/[^\p{L}]/gu, "");
  const up = letters.replace(/[^\p{Lu}]/gu, "").length / Math.max(1, letters.length);
  if (up < 0.6) return s;
  const low = s.toLowerCase().replace(/(\d)\s?ml/g, "$1 ml");
  return low.charAt(0).toUpperCase() + low.slice(1);
};
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
const COLORS = ["#067a34", "#0b5cad", "#6d3aa8", "#c4410b", "#0f766e", "#b4235a", "#4338ca"];

export async function GET(req: Request) {
  const story = new URL(req.url).searchParams.get("format") === "story";
  const { t } = getT("fr");
  const drops = socialDrops(story ? 7 : 5);
  const s = stats();
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const [r400, r700, r800] = await loadFonts();

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "linear-gradient(160deg, #04602a 0%, #067a34 38%, #0f766e 100%)", fontFamily: "Rubik", color: "#1d2328", padding: 56 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", color: "#ffffff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="54" height="54" viewBox="0 0 24 24"><path d={MARK_PATH} fill="#ffffff" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" /></svg>
            <div style={{ display: "flex", fontSize: 46, fontWeight: 800, letterSpacing: -1.5 }}>
              para<span style={{ color: "#9ff0bd" }}>mini</span>
            </div>
          </div>
          <div style={{ display: "flex", background: "#ffffff22", borderRadius: 999, padding: "10px 22px", fontSize: 26, fontWeight: 700 }}>{t.visualWeek}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34, color: "#ffffff" }}>
          <div style={{ display: "flex", fontSize: story ? 84 : 74, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{t.visualTitle}</div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 12, color: "#d3f5df" }}>{t.visualSub(s.shops)}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: story ? 18 : 14, marginTop: story ? 40 : 30, flexGrow: 1 }}>
          {drops.map((d, i) => (
            <div key={d.p.id} style={{ display: "flex", alignItems: "center", gap: 24, background: "#ffffff", borderRadius: 28, padding: story ? "22px 28px" : "18px 26px", boxShadow: "0 10px 30px rgba(0,0,0,0.18)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 66, height: 66, borderRadius: 20, background: COLORS[i % COLORS.length], color: "#ffffff", fontSize: 32, fontWeight: 800 }}>{i + 1}</div>
              <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, flexShrink: 1, width: 0 }}>
                <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#4a5561", textTransform: "uppercase", letterSpacing: 1 }}>{d.p.brand ?? ""}</div>
                <div style={{ display: "flex", fontSize: 31, fontWeight: 700, lineHeight: 1.2, marginTop: 4 }}>{cut(tidy(stripBrand(d.p.title, d.p.brand)), 40)}</div>
                <div style={{ display: "flex", fontSize: 23, color: "#4a5561", marginTop: 6 }}>{t.atShop(getShop(d.shop)?.name ?? d.shop)}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <div style={{ display: "flex", background: "#c4410b", color: "#ffffff", borderRadius: 14, padding: "6px 14px", fontSize: 26, fontWeight: 800 }}>−{Math.round(d.pct)} %</div>
                <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#067a34", marginTop: 8 }}>{fmt(d.now)} DT</div>
                <div style={{ display: "flex", fontSize: 24, color: "#6b7580", textDecoration: "line-through" }}>{fmt(d.before)} DT</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24, color: "#ffffff" }}>
          <div style={{ display: "flex", fontSize: 28 }}>{t.visualFoot}</div>
          <div style={{ display: "flex", background: "#ffffff", color: "#04602a", borderRadius: 999, padding: "14px 28px", fontSize: 30, fontWeight: 800 }}>{host}</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: story ? 1920 : 1350,
      headers: { "Cache-Control": "public, max-age=3600" },
      fonts: [
        { name: "Rubik", data: r400, weight: 400, style: "normal" },
        { name: "Rubik", data: r700, weight: 700, style: "normal" },
        { name: "Rubik", data: r800, weight: 800, style: "normal" },
      ],
    },
  );
}
