"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, LayoutGrid, X } from "lucide-react";
import CategoryIcon from "./CategoryIcon";

type MenuItem = {
  id: string;
  title: string;
  href: string;
  browse: string;
  aisles: { name: string; href: string }[];
  brands: { name: string; href: string; count: number }[];
};

export default function CatalogMenu({ items, brandsHref, brandsLabel, label, allLabel, expandLabel, aislesLabel, featuredLabel, closeLabel }: {
  items: MenuItem[];
  brandsHref: string;
  brandsLabel: string;
  label: string;
  allLabel: string;
  expandLabel: string;
  aislesLabel: string;
  featuredLabel: string;
  closeLabel: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ entry: string; view: string } | null>(null);
  const open = menu?.view;
  const active = items.find(item => item.id === open);
  const quick = items.slice(0, 6);

  useEffect(() => {
    if (!open) return;
    const first = panel.current?.querySelector("a") ?? panel.current?.querySelector("button");
    first?.focus({ preventScroll: true });
    function outside(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setMenu(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenu(null);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function toggle(event: MouseEvent<HTMLButtonElement>, id: string) {
    trigger.current = event.currentTarget;
    setMenu(menu?.entry === id ? null : { entry: id, view: id });
  }

  function close() {
    setMenu(null);
    trigger.current?.focus();
  }

  return (
    <nav ref={nav} aria-label={label} className="relative border-t border-line bg-paper"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(null);
      }}>
      <ul className="mx-auto flex min-h-11 max-w-7xl items-center gap-2 px-3 text-sm sm:px-6 xl:gap-4">
        <li>
          <button type="button" aria-expanded={menu?.entry === "all"} aria-controls="catalog-menu-panel"
            onClick={event => toggle(event, "all")} className="flex min-h-11 items-center gap-2 pe-2 font-semibold text-brand-deep hover:underline lg:border-e lg:border-line lg:pe-3">
            <LayoutGrid className="size-4" aria-hidden />{allLabel}
            <ChevronDown className={menu?.entry === "all" ? "size-4 rotate-180" : "size-4"} aria-hidden />
          </button>
        </li>
        {quick.map(item => (
          <li key={item.id} className="hidden shrink-0 items-center lg:flex">
            <Link href={item.href} prefetch={false} onNavigate={() => setMenu(null)}
              className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap py-2 text-ink hover:text-brand hover:underline">
              <CategoryIcon id={item.id} className="size-4 text-brand" />{item.title}
            </Link>
            {item.brands.length + item.aisles.length > 0 && (
              <button type="button" aria-label={expandLabel + " · " + item.title}
                aria-expanded={menu?.entry === item.id} aria-controls="catalog-menu-panel"
                onClick={event => toggle(event, item.id)}
                className="grid h-10 w-7 shrink-0 place-items-center text-brand-deep hover:bg-brand-tint">
                <ChevronDown className={menu?.entry === item.id ? "size-4 rotate-180" : "size-4"} aria-hidden />
              </button>
            )}
          </li>
        ))}
        <li className="ms-auto shrink-0">
          <Link href={brandsHref} prefetch={false} onNavigate={() => setMenu(null)} className="inline-flex min-h-11 items-center gap-1 font-medium text-brand-deep hover:underline">
            {brandsLabel}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
          </Link>
        </li>
      </ul>
      <div ref={panel} id="catalog-menu-panel" hidden={!open} className="absolute inset-x-0 top-full z-50 max-h-[min(65dvh,35rem)] overflow-y-auto overscroll-contain border-y border-line bg-paper shadow-[0_18px_32px_#1928211c]">
        {open && (
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line pb-3">
              <h2 className="pm-display min-w-0 text-2xl sm:text-3xl">{active?.title ?? allLabel}</h2>
              <div className="flex items-center gap-2">
                {active && <button type="button" onClick={() => setMenu(current => current && { ...current, view: "all" })} className="min-h-11 px-2 text-sm font-semibold text-brand-deep underline underline-offset-4">{allLabel}</button>}
                <button type="button" onClick={close} aria-label={closeLabel} className="grid size-11 shrink-0 place-items-center rounded-md text-brand-deep hover:bg-linen">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
            </div>
            {active ? (
              <div className="mt-4 grid gap-4 md:grid-cols-[minmax(10rem,1fr)_3fr]">
                <Link href={active.href} onNavigate={() => setMenu(null)} prefetch={false}
                  className="flex min-h-12 items-center justify-between gap-2 self-start bg-linen p-3 text-sm font-semibold text-brand-deep hover:underline">
                  {active.browse}<ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden />
                </Link>
                <div>
                  {active.aisles.length > 0 && (
                    <>
                      <p className="mb-1 text-sm font-semibold text-ink-soft">{aislesLabel}</p>
                      <ul className="mb-5 grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
                        {active.aisles.map(aisle => (
                          <li key={aisle.href}><Link href={aisle.href} prefetch={false} onNavigate={() => setMenu(null)}
                            className="flex min-h-11 items-center border-b border-line px-1 text-sm font-medium hover:text-brand hover:underline">{aisle.name}</Link></li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="mb-1 text-sm font-semibold text-ink-soft">{featuredLabel}</p>
                  <ul className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
                    {active.brands.map(brand => (
                      <li key={brand.href}><Link href={brand.href} prefetch={false} onNavigate={() => setMenu(null)}
                        className="flex min-h-11 items-center justify-between gap-2 border-b border-line px-1 text-sm hover:text-brand hover:underline">
                        <bdi>{brand.name}</bdi><span className="num text-xs text-ink-soft">{brand.count}</span>
                      </Link></li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map(item => (
                  <li key={item.id} className="flex min-w-0 items-center border-b border-line">
                    <Link href={item.href} prefetch={false} onNavigate={() => setMenu(null)} className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-sm font-medium hover:text-brand hover:underline">
                      <CategoryIcon id={item.id} className="size-4 shrink-0 text-brand" />{item.title}
                    </Link>
                    {item.brands.length + item.aisles.length > 0 && (
                      <button type="button" aria-label={expandLabel + " · " + item.title} onClick={() => setMenu(current => current && { ...current, view: item.id })}
                        className="grid size-11 shrink-0 place-items-center text-brand hover:bg-linen">
                        <ChevronDown className="size-4 -rotate-90 rtl:rotate-90" aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
