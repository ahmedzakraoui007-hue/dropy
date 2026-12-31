const at = (price: number, min: number, max: number) => max > min ? ((price - min) / (max - min)) * 100 : 0;

export default function MiniScale({ prices }: { prices: number[] }) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (prices.length < 2 || max - min < 0.05) return null;
  const marks = [...new Set(prices.map((p) => Math.round(at(p, min, max) / 4) * 4))].filter((x) => x > 0);
  return (
    <span aria-hidden className="relative mt-2 block h-2.5 border-b border-ink/25">
      {marks.map((x) => <i key={x} className="absolute bottom-0 h-1.5 w-px bg-ink/40" style={{ insetInlineStart: `min(${x}%, calc(100% - 1px))` }} />)}
      <i className="absolute bottom-0 start-0 h-2.5 w-[5px] bg-brand" />
    </span>
  );
}
