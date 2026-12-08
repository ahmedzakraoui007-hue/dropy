"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyText({ text, label, done }: { text: string; label: string; done: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div>
      <textarea readOnly value={text} rows={10} dir="auto" className="w-full rounded-xl border border-line bg-mist p-3 text-sm leading-relaxed" />
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }}
        className="mt-2 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-black"
      >
        {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {ok ? done : label}
      </button>
    </div>
  );
}
