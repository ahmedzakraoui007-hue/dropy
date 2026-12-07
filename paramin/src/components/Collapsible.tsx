"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Collapsible({ more, less, children }: { more: string; less: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className={open ? "" : "relative max-h-[4.6rem] overflow-hidden"}>
        {children}
        {open ? null : <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-paper to-transparent" />}
      </div>
      <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline" aria-expanded={open}>
        {open ? less : more}
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}
