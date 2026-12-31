"use client";

import { usePathname, useSearchParams } from "next/navigation";
import SearchBox, { type SearchLabels } from "./SearchBox";

export default function HeaderSearch({ lang, labels }: { lang: "fr" | "ar"; labels: SearchLabels }) {
  const path = usePathname();
  const search = useSearchParams();
  const query = path?.endsWith("/recherche") ? search?.get("q") ?? "" : "";
  return <SearchBox key={query} lang={lang} labels={labels} defaultValue={query} />;
}
