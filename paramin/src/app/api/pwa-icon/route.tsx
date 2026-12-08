import { ImageResponse } from "next/og";
import { BRAND_GREEN, MARK_PATH } from "@/lib/brand";

export async function GET(req: Request) {
  const size = new URL(req.url).searchParams.get("size") === "512" ? 512 : 192;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND_GREEN }}>
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24">
          <path d={MARK_PATH} fill="#ffffff" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=604800" } },
  );
}
