"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import CategoryIcon from "./CategoryIcon";

type MenuItem = {
  id: string;
  title: string;
  href: string;
  browse: string;
  brands: { name: string; href: string; count: number }[];
};

export default function CatalogMenu({ items, brandsHref, brandsLabel, label, expandLabel, featuredLabel }: {
  items: MenuItem[];
  brandsHref: string;
  brandsLabel: string;
  label: string;
  expandLabel: string;
  featuredLabel: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const active = items.find((item) => item.id === open);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector("a")?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <nav ref={nav} aria-label={label} className="relative border-t border-line"
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null); }}>
      <ul className="scrollbar-none mx-auto flex max-w-7xl gap-3 overflow-x-auto whitespace-nowrap px-4 text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex shrink-0 items-center">
            <Link href={item.href} prefetch={false} onNavigate={() => setOpen(null)}
              className="flex min-h-11 items-center gap-1.5 border-b-2 border-transparent py-2.5 text-ink hover:border-brand hover:text-brand">
              <CategoryIcon id={item.id} className="h-4 w-4 text-brand/80" />
              {item.title}
            </Link>
            {item.brands.length > 0 && (
              <button type="button" aria-label={expandLabel + " · " + item.title}
                aria-expanded={open === item.id} aria-controls="catalog-menu-panel"
                onClick={(event) => {
                  toggle.current = event.currentTarget;
                  setOpen(open === item.id ? null : item.id);
                }}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-brand-deep hover:bg-brand-tint focus-visible:outline-2">
                <ChevronDown className={open === item.id ? "size-4 rotate-180" : "size-4"} aria-hidden />
              </button>
            )}
          </li>
        ))}
        <li className="shrink-0">
          <Link href={brandsHref} prefetch={false} onNavigate={() => setOpen(null)} className="flex min-h-11 items-center font-medium hover:text-brand">{brandsLabel}</Link>
        </li>
      </ul>
      <div ref={panel} id="catalog-menu-panel" hidden={!active} className="absolute inset-x-0 top-full z-50 max-h-[min(60vh,30rem)] overflow-y-auto border-y border-line bg-paper shadow-lg">
        {active && (
          <div className="mx-auto max-w-5xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">{active.title}</p>
              <Link href={active.href} onNavigate={() => setOpen(null)} prefetch={false}
                className="font-semibold text-brand-deep underline underline-offset-4">{active.browse}</Link>
            </div>
            <p className="mt-4 text-sm text-ink-soft">{featuredLabel}</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-3" dir="ltr">
              {active.brands.map((brand) => (
                <li key={brand.href}><Link href={brand.href} prefetch={false} onNavigate={() => setOpen(null)}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-mist px-3 text-sm hover:text-brand">
                  <span>{brand.name}</span><span className="num text-xs text-ink-soft">{brand.count}</span>
                </Link></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}
