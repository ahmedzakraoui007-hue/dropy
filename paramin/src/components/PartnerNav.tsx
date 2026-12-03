"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BarChart3, Bell, CreditCard, Eye, LayoutDashboard, Lightbulb, Settings, ShoppingBag, Tags, TrendingUp, Users } from "lucide-react";

const ICONS: Record<string, typeof Bell> = { overview: LayoutDashboard, alertes: Bell, performance: Eye, tendances: TrendingUp, prix: Tags, concurrents: Users, analyse: BarChart3, opportunites: Lightbulb, commandes: ShoppingBag, abonnement: CreditCard, reglages: Settings };

export default function PartnerNav({ base, tabs, shops, badges, vertical }: { base: string; tabs: { key: string; label: string }[]; shops: { id: string; name: string }[]; badges: Record<string, number>; vertical?: boolean }) {
  const path = usePathname() || base;
  const sp = useSearchParams();
  const shop = sp?.get("shop") || shops[0]?.id || "";
  const q = shops.length > 1 ? `?shop=${encodeURIComponent(shop)}` : "";
  return (
    <nav className={vertical ? "flex flex-col gap-0.5 text-sm" : "scrollbar-none -mb-px flex gap-1 overflow-x-auto text-sm"}>
      {tabs.map((t) => {
        const href = t.key === "overview" ? base : `${base}/${t.key}`;
        const on = t.key === "overview" ? path === base : path.startsWith(href);
        const Icon = ICONS[t.key] || LayoutDashboard;
        const n = badges[t.key] || 0;
        return (
          <Link
            key={t.key}
            href={href + q}
            className={
              vertical
                ? `flex items-center gap-3 rounded-md px-3 py-2 ${on ? "bg-brand-tint font-medium text-brand" : "text-ink-soft hover:bg-mist hover:text-ink"}`
                : `flex shrink-0 items-center gap-1.5 border-b-2 px-2 py-2.5 ${on ? "border-brand font-medium text-brand" : "border-transparent text-ink-soft"}`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className={vertical ? "flex-1" : ""}>{t.label}</span>
            {n ? <span className="rounded-full bg-deal px-1.5 text-[11px] font-semibold leading-5 text-white num">{n}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}

export function ShopSwitch({ shops }: { shops: { id: string; name: string }[] }) {
  const path = usePathname() || "";
  const sp = useSearchParams();
  const shop = sp?.get("shop") || shops[0]?.id || "";
  if (shops.length < 2) return <p className="truncate font-semibold">{shops[0]?.name}</p>;
  return (
    <div className="flex flex-wrap gap-1.5 text-sm">
      {shops.map((s) => (
        <Link key={s.id} href={`${path}?shop=${encodeURIComponent(s.id)}`} className={`rounded border px-2 py-0.5 ${s.id === shop ? "border-brand bg-brand-tint font-medium" : "border-line hover:border-brand"}`}>
          {s.name}
        </Link>
      ))}
    </div>
  );
}
