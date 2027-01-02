import type { CSSProperties } from "react";

const MARK = "#cadre=";
const TARGET = 0.97;

export function framed({ images, frame }: { images: string[]; frame?: [number, string | 0] }) {
  const box = frame?.[1];
  return box ? images.map((url, i) => (i === frame[0] && !url.includes("#") ? url + MARK + box : url)) : images;
}

export function splitFrame(url: string): { url: string; box?: string } {
  const at = url.indexOf(MARK);
  return at < 0 ? { url } : { url: url.slice(0, at), box: url.slice(at + MARK.length) };
}

export function frameStyle(box: string | undefined, limit = 2.2): CSSProperties | undefined {
  const values = (box ?? "").split(",").map(Number);
  if (values.length !== 5 || !values.every(Number.isFinite)) return undefined;
  const [x, y, w, h, ratio] = values.map((n) => n / 100);
  if (w <= 0 || h <= 0 || ratio <= 0 || x < 0 || y < 0 || x + w > 1.001 || y + h > 1.001) return undefined;
  const wide = Math.min(1, ratio);
  const tall = Math.min(1, 1 / ratio);
  const left = (1 - wide) / 2 + x * wide;
  const top = (1 - tall) / 2 + y * tall;
  const width = w * wide;
  const height = h * tall;
  const zoom = Math.min(limit, TARGET / Math.max(width, height));
  if (zoom < 1.08) return undefined;
  const pct = (n: number) => `${Math.round(Math.max(0, n) * 1000) / 10}%`;
  const shift = (n: number) => `${Math.round(n * 1000) / 10}%`;
  return {
    clipPath: `inset(${pct(top)} ${pct(1 - left - width)} ${pct(1 - top - height)} ${pct(left)})`,
    transform: `scale(${Math.round(zoom * 100) / 100}) translate(${shift(0.5 - left - width / 2)}, ${shift(0.5 - top - height / 2)})`,
  };
}
