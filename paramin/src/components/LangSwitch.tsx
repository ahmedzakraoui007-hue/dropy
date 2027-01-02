"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function LangSwitch({ lang, label, code }: { lang: "fr" | "ar"; label: string; code: string }) {
  const path = (usePathname() || "/").replace(/^\/fr(?=\/|$)/, "").replace(/(\/guide\/[^/]+)\/liste$/, "$1") || "/";
  const sp = useSearchParams();
  const bare = lang === "ar" ? path.replace(/^\/ar(?=\/|$)/, "") || "/" : path;
  const target = lang === "ar" ? bare : `/ar${bare === "/" ? "" : bare}`;
  const qs = sp?.toString();
  return (
    <Link href={qs ? `${target}?${qs}` : target} prefetch={false} hrefLang={lang === "ar" ? "fr" : "ar"} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-line px-2.5 py-1 text-sm text-ink-soft hover:border-brand hover:text-brand sm:min-h-0 sm:min-w-0 sm:px-2" aria-label={label}>
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{code}</span>
    </Link>
  );
}
