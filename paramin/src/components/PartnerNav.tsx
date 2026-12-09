"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Bell, ChevronDown, Menu, CreditCard, Eye, LayoutDashboard, Lightbulb, List, Percent, PiggyBank, ScanBarcode, Settings, ShoppingBag, Tags, TrendingUp, Users } from "lucide-react";

const ICONS: Record<string, typeof Bell> = { overview: LayoutDashboard, alertes: Bell, performance: Eye, tendances: TrendingUp, prix: Tags, concurrents: Users, analyse: BarChart3, opportunites: Lightbulb, commandes: ShoppingBag, marge: PiggyBank, produits: List, promos: Percent, scanner: ScanBarcode, abonnement: CreditCard, reglages: Settings };

export default function PartnerNav({ base, tabs, shops, badges, vertical, groups }: { base: string; tabs: { key: string; label: string }[]; shops: { id: string; name: string }[]; badges: Record<string, number>; vertical?: boolean; groups?: [string, string[]][] }) {
  const path = usePathname() || base;
  const sp = useSearchParams();
  const shop = sp?.get("shop") || shops[0]?.id || "";
  const q = shops.length > 1 ? `?shop=${encodeURIComponent(shop)}` : "";
  const item = (t: { key: string; label: string }) => {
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
  };
  if (vertical && groups) {
    const byKey = new Map(tabs.map((t) => [t.key, t]));
    return (
      <nav className="flex flex-col gap-4 text-sm">
        {groups.map(([label, keys]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-soft/80">{label}</p>
            {keys.map((k) => byKey.get(k)).filter((t): t is { key: string; label: string } => Boolean(t)).map(item)}
          </div>
        ))}
      </nav>
    );
  }
  return <nav className={vertical ? "flex flex-col gap-0.5 text-sm" : "scrollbar-none -mb-px flex gap-1 overflow-x-auto text-sm"}>{tabs.map(item)}</nav>;
}

export function PartnerTitle({ base, labels, descs }: { base: string; labels: Record<string, string>; descs: Record<string, string> }) {
  const path = usePathname() || base;
  const key = path === base ? "overview" : path.slice(base.length + 1).split("/")[0];
  if (key === "overview" || !labels[key]) return null;
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight">{labels[key]}</h1>
      {descs[key] ? <p className="mt-1 max-w-3xl text-sm text-ink-soft">{descs[key]}</p> : null}
    </div>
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

export function MobileMenu({ base, tabs, shops, badges, groups, label, children }: { base: string; tabs: { key: string; label: string }[]; shops: { id: string; name: string }[]; badges: Record<string, number>; groups: [string, string[]][]; label: string; children?: React.ReactNode }) {
  const path = usePathname() || base;
  const sp = useSearchParams();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path, sp]);
  const key = path === base ? "overview" : path.slice(base.length + 1).split("/")[0];
  const current = tabs.find((t) => t.key === key);
  const Icon = ICONS[current?.key ?? "overview"] || LayoutDashboard;
  const alerts = Object.values(badges).reduce((a, n) => a + n, 0);
  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm font-medium">
        {current ? <Icon className="h-4 w-4 text-brand" /> : <Menu className="h-4 w-4 text-brand" />}
        <span className="flex-1 text-start">{current?.label ?? label}</span>
        {alerts && !open ? <span className="rounded-full bg-deal px-1.5 text-[11px] font-semibold leading-5 text-white num">{alerts}</span> : null}
        <ChevronDown className={`h-4 w-4 text-ink-soft transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div className="mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-line bg-paper p-2 shadow-lg">
          {children ? <div className="mb-3 px-1 pt-1">{children}</div> : null}
          <PartnerNav base={base} tabs={tabs} shops={shops} badges={badges} vertical groups={groups} />
        </div>
      ) : null}
    </div>
  );
}
