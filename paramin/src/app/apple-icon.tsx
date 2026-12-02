import { ImageResponse } from "next/og";
import { BRAND_GREEN, MARK_PATH } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND_GREEN }}>
        <svg width="116" height="116" viewBox="0 0 24 24">
          <path d={MARK_PATH} fill="#ffffff" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
