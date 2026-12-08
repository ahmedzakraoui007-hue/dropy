const COLORS = ["#067a34", "#0b5cad", "#7b3fb0", "#b4235a", "#0f766e", "#4338ca", "#a14c06", "#9d174d"];

export default function ShopAvatar({ id, name, size = 44 }: { id: string; name: string; size?: number }) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? id).slice(0, 2)).toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-sm"
      style={{ width: size, height: size, background: COLORS[h % COLORS.length], fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}
