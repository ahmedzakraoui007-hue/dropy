import { BRAND_GREEN, MARK_PATH } from "@/lib/brand";

export function LogoMark({ className = "h-7 w-7", color = BRAND_GREEN }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d={MARK_PATH} fill={color} stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} dir="ltr">
      <LogoMark />
      <span className="text-[23px] font-semibold leading-none tracking-[-0.03em] text-ink">
        para<span className="text-brand">mini</span>
      </span>
    </span>
  );
}
