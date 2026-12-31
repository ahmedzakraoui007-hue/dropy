"use client";

import { Children, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export default function HomeTabs({ names, label, children }: { names: string[]; label: string; children: ReactNode }) {
  const id = useId();
  const [on, setOn] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  function move(event: KeyboardEvent) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (on + (rtl ? -step : step) + names.length) % names.length;
    setOn(next);
    list.current?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <>
      <div ref={list} role="tablist" aria-label={label} onKeyDown={move} className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        {names.map((name, i) => (
          <button key={name} type="button" role="tab" id={`${id}t${i}`} aria-controls={`${id}p${i}`} aria-selected={on === i} tabIndex={on === i ? 0 : -1} onClick={() => setOn(i)}
            className="min-h-11 shrink-0 rounded-full border border-line px-4 text-[15px] font-semibold hover:border-ink aria-selected:border-ink aria-selected:bg-ink aria-selected:text-paper">
            {name}
          </button>
        ))}
      </div>
      {Children.map(children, (panel, i) => (
        <div role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`} hidden={on !== i}>{panel}</div>
      ))}
    </>
  );
}
