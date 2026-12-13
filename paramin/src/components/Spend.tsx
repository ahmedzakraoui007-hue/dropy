"use client";

import { useState } from "react";

export default function Spend({ count, label, unit }: { count: number; label: string; unit: string }) {
  const [value, setValue] = useState("");
  const spend = Number(value.replace(",", "."));
  return <div className="mt-4 flex flex-wrap items-center gap-3">
    <label>{label} <input inputMode="decimal" placeholder="0.00" className="w-28 rounded-xl border border-line bg-paper p-2" value={value} onChange={e => setValue(e.target.value)} /></label>
    <output>{unit} · {count && value.trim() && Number.isFinite(spend) && spend >= 0 ? (spend / count).toFixed(3) + " $" : "—"}</output>
  </div>;
}
