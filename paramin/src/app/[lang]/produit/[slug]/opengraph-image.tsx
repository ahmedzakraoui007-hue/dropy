import { ImageResponse } from "next/og";
import sharp from "sharp";
import { MARK_PATH } from "@/lib/brand";
import { fmt, getProduct, getShop, resolveProduct } from "@/lib/catalog";
import { fullImage } from "@/lib/site";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

const MAX_BYTES = 1_500_000;
const PRIVATE_HOST = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|\[f[cd]|\[fe80)/i;

function isSafeImageUrl(raw: string) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (PRIVATE_HOST.test(u.hostname) || u.hostname.endsWith(".local") || u.hostname.endsWith(".internal")) return false;
    return true;
  } catch {
    return false;
  }
}

async function readLimited(body: ReadableStream<Uint8Array> | null) {
  if (!body) return null;
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  return Buffer.concat(chunks, total);
}

async function toDataUrl(url: string) {
  if (!isSafeImageUrl(url)) return null;
  try {
    const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(3500), headers: { "User-Agent": "Mozilla/5.0 (compatible; ParaminBot/0.1; +https://paramini.tn/a-propos)" } });
    if (!res.ok) return null;
    const len = Number(res.headers.get("content-length") || 0);
    if (len > MAX_BYTES) return null;
    const mime = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (mime !== "image/png" && mime !== "image/jpeg" && mime !== "image/jpg" && mime !== "image/webp") return null;
    const buf = await readLimited(res.body);
    if (!buf || !buf.length) return null;
    const png = await sharp(buf, { limitInputPixels: 16000000 }).rotate().resize(340,340,{fit:"inside"}).png().toBuffer();
    return "data:image/png;base64," + png.toString("base64");
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = resolveProduct(slug); const p = r.product ?? (r.redirect ? getProduct(r.redirect) : undefined);
  let img: string | null = null;
  if (p?.images[0]) img = await toDataUrl(p.images[0]);
  if (!img && p?.images[0] && fullImage(p.images[0]) !== p.images[0]) img = await toDataUrl(fullImage(p.images[0]));
  const offers = p ? p.offers.filter((o) => o.inStock).slice(0, 4) : [];
  const max = offers.length ? Math.max(...offers.map((o) => o.price)) : 1;
  function render(photo: string | null) {
    return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff", fontFamily: "sans-serif", padding: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 420, height: "100%", background: "#ffffff", borderRadius: 16, border: "2px solid #dfe3e8", alignItems: "center", justifyContent: "center" }}>
          {photo ? <img src={photo} width={340} height={340} style={{ objectFit: "contain" }} /> : <div style={{ fontSize: 160, fontWeight: 800, color: "#e3e7ee" }}>P</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingLeft: 48, justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="52" height="52" viewBox="0 0 24 24"><path d={MARK_PATH} fill="#067a34" fillRule="evenodd" /></svg>
            <div style={{ fontSize: 40, fontWeight: 800, color: "#1d2328", display: "flex" }}>
              para<span style={{ color: "#067a34" }}>mini</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {p?.brand ? <div style={{ fontSize: 24, fontWeight: 700, color: "#067a34", textTransform: "uppercase", letterSpacing: 2 }}>{p.brand}</div> : null}
            <div style={{ fontSize: 44, fontWeight: 800, color: "#1d2328", lineHeight: 1.1, marginTop: 8, maxHeight: 150, overflow: "hidden" }}>{p?.title ?? "Paramini"}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {offers.map((o, i) => (
              <div key={o.shop} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24 }}>
                <div style={{ width: 200, color: i === 0 ? "#1d2328" : "#3a4456", fontWeight: i === 0 ? 800 : 500, display: "flex" }}>{getShop(o.shop)?.name}</div>
                <div style={{ display: "flex", flex: 1, height: 14, background: "#e3e7ee", borderRadius: 7 }}>
                  <div style={{ width: `${Math.max(15, (o.price / max) * 100)}%`, height: 14, background: i === 0 ? "#067a34" : "#9aa3b2", borderRadius: 7 }} />
                </div>
                <div style={{ width: 150, textAlign: "right", fontWeight: 800, color: i === 0 ? "#067a34" : "#1d2328", display: "flex", justifyContent: "flex-end" }}>{fmt(o.price)}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#eaf6ee", borderRadius: 12, padding: "16px 24px" }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#1d2328", display: "flex" }}>{p?.minPrice != null ? `dès ${fmt(p.minPrice)} DT` : "Comparez les prix"}</div>
            <div style={{ fontSize: 24, color: "#1d2328", display: "flex" }}>{p ? `${p.inStockCount || p.shopsCount} parapharmacie${(p.inStockCount || p.shopsCount) > 1 ? "s" : ""}` : ""}</div>
          </div>
        </div>
      </div>
    ),
    size,
    );
  }
  try {
    const bytes = await render(img).arrayBuffer();
    return new Response(bytes, { headers: { "Content-Type": contentType } });
  } catch {
    return render(null);
  }
}
