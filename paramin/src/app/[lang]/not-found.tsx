"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getT } from "@/lib/i18n";
import SearchBox from "@/components/SearchBox";
import { searchLabels } from "@/components/labels";

export default function NotFound() {
  const path = usePathname() || "";
  const lang = path === "/ar" || path.startsWith("/ar/") ? "ar" : "fr";
  const { t } = getT(lang);
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <p className="text-sm text-ink-soft num">404</p>
      <h1 className="mt-2 text-2xl font-semibold">{t.notFoundTitle}</h1>
      <p className="mt-2 text-ink-soft">{t.notFoundSub}</p>
      <div className="mt-8 text-start">
        <SearchBox lang={lang} labels={searchLabels(t, true)} size="lg" />
      </div>
      <Link href={lang === "ar" ? "/ar" : "/"} className="mt-6 inline-block text-brand hover:underline">
        {t.backHome}
      </Link>
    </div>
  );
}
