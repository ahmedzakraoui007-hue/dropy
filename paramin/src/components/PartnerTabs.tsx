"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function PartnerTabs({ base, tabs, shops }: { base: string; tabs: { key: string; label: string }[]; shops: { id: string; name: string }[] }) {
  const path = usePathname() || base;
  const sp = useSearchParams();
  const shop = sp?.get("shop") || shops[0]?.id || "";
  const q = shops.length > 1 ? `?shop=${encodeURIComponent(shop)}` : "";
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line">
      <nav className="scrollbar-none -mb-px flex gap-5 overflow-x-auto text-sm">
        {tabs.map((t) => {
          const href = t.key === "overview" ? base : `${base}/${t.key}`;
          const on = t.key === "overview" ? path === base : path.startsWith(href);
          return (
            <Link key={t.key} href={href + q} className={`shrink-0 border-b-2 py-2.5 ${on ? "border-brand font-medium text-brand" : "border-transparent text-ink-soft hover:text-ink"}`}>
              {t.label}
            </Link>
          );
        })}
      </nav>
      {shops.length > 1 ? (
        <div className="flex flex-wrap gap-2 pb-2 text-sm">
          {shops.map((s) => (
            <Link key={s.id} href={`${path}?shop=${encodeURIComponent(s.id)}`} className={`rounded border px-2.5 py-1 ${s.id === shop ? "border-brand bg-brand-tint" : "border-line hover:border-brand"}`}>
              {s.name}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
