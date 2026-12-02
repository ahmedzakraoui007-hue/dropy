import { Suspense } from "react";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import { CATEGORY_IDS } from "@/lib/catalog";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import LangSwitch from "./LangSwitch";
import { searchLabels } from "./labels";

export default function Header({ lang }: { lang: Lang }) {
  const { t } = getT(lang);
  return (
    <header className="relative z-40 bg-paper shadow-[0_1px_0_var(--color-line)] md:sticky md:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2.5 px-4 py-3">
        <Link href={lp(lang, "/")} aria-label="Paramin" className="shrink-0">
          <Logo />
        </Link>
        <div className="order-3 w-full md:order-none md:max-w-2xl md:flex-1">
          <SearchBox lang={lang} labels={searchLabels(t)} />
        </div>
        <nav className="ms-auto flex items-center gap-4 text-sm">
          <Link href={lp(lang, "/paras")} className="hidden text-ink-soft hover:text-ink lg:inline">
            {t.paras}
          </Link>
          <Link href={lp(lang, "/ajouter-ma-para")} className="hidden text-ink-soft hover:text-ink sm:inline">
            {t.addPara}
          </Link>
          <Suspense fallback={null}>
            <LangSwitch lang={lang} label={t.lang} code={t.langCode} />
          </Suspense>
        </nav>
      </div>
      <nav className="border-t border-line">
        <ul className="scrollbar-none mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 text-sm">
          {CATEGORY_IDS.filter((c) => c !== "autres").map((c) => (
            <li key={c} className="shrink-0">
              <Link href={lp(lang, `/categorie/${c}`)} className="block border-b-2 border-transparent py-2.5 text-ink hover:border-brand hover:text-brand">
                {t.catNames[c]}
              </Link>
            </li>
          ))}
          <li className="shrink-0">
            <Link href={lp(lang, "/marques")} className="block border-b-2 border-transparent py-2.5 font-medium text-ink hover:border-brand hover:text-brand">
              {t.allBrands}
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
