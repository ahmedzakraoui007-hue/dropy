"use client";

import { useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export default function ListingControls({ filterLabel, activeCount, sortLabel, currentSort, sorting, filters, children }: {
  filterLabel: string;
  activeCount: number;
  sortLabel: string;
  currentSort: string;
  sorting: ReactNode;
  filters: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const sortMenu = useRef<HTMLDetailsElement>(null);

  function filterUsed(event: MouseEvent<HTMLElement>) {
    if (!open || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element) || !event.target.closest("a[href]")) return;
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }

  return (
    <div className="mt-5 grid min-w-0 grid-cols-2 items-start gap-3 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-7"
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        if (sortMenu.current?.open && sortMenu.current.contains(document.activeElement)) {
          sortMenu.current.open = false;
          sortMenu.current.querySelector("summary")?.focus();
        } else if (open) {
          setOpen(false);
          toggle.current?.focus({ preventScroll: true });
        }
      }}>
      <button ref={toggle} type="button" aria-expanded={open} aria-controls={id}
        onClick={() => {
          if (sortMenu.current) sortMenu.current.open = false;
          setOpen(!open);
        }} className="flex min-h-12 items-center justify-between gap-1 rounded-md border border-line bg-linen px-3 text-start text-sm font-semibold text-brand-deep lg:hidden">
        <span className="flex items-center gap-1.5"><SlidersHorizontal className="size-4 shrink-0" aria-hidden />{filterLabel}</span>
        {activeCount > 0 && <span className="num shrink-0 text-xs">{activeCount}</span>}
      </button>
      <details ref={sortMenu} className="group relative min-w-0 lg:col-start-2 lg:row-start-1 lg:justify-self-end"
        onToggle={event => { if (event.currentTarget.open) setOpen(false); }}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (!(event.target instanceof Element) || !event.target.closest("a[href]")) return;
          const menu = sortMenu.current;
          if (!menu) return;
          menu.open = false;
          menu.querySelector("summary")?.focus({ preventScroll: true });
        }}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-1.5 rounded-md border border-line px-2.5 text-sm font-semibold text-brand-deep [&::-webkit-details-marker]:hidden sm:px-3">
          <span className="min-w-0">
            <span className="block text-[10px] font-normal text-ink-soft">{sortLabel}</span>
            <span className="block leading-tight">{currentSort}</span>
          </span>
          <ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden />
        </summary>
        <div className="absolute end-0 top-full z-20 mt-1 min-w-full rounded-md border border-line bg-paper p-1 shadow-md sm:min-w-44">{sorting}</div>
      </details>
      <aside id={id} aria-label={filterLabel} onClick={filterUsed}
        className={`col-span-2 min-w-0 rounded-md border border-line bg-linen p-3 sm:p-4 lg:sticky lg:top-32 lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto lg:border-0 lg:bg-paper lg:p-0 lg:pe-4 lg:[scrollbar-width:thin] ${open ? "" : "hidden"}`}>
        {filters}
      </aside>
      <div className="col-span-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-2">{children}</div>
    </div>
  );
}
