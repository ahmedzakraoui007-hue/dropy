import { Suspense } from "react";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import { CATEGORY_IDS, fmt, megaMenu } from "@/lib/catalog";
import ProductImage from "./ProductImage";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import HideOnHome from "./HideOnHome";
import CategoryIcon from "./CategoryIcon";
import LangSwitch from "./LangSwitch";
import FavLink from "./FavLink";
import { searchLabels } from "./labels";
import { Menu, ScanBarcode } from "lucide-react";

export default function Header({ lang }: { lang: Lang }) {
  const { t } = getT(lang);
  const cur = lang === "ar" ? "د.ت" : "DT";
  const menu = megaMenu();
  return (
    <header className="relative z-40 bg-paper shadow-[0_1px_0_var(--color-line)] md:sticky md:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-1 gap-y-2.5 px-3 py-3 sm:gap-x-6 sm:px-4">
        <Link href={lp(lang, "/")} aria-label="Paramini" className="shrink-0">
          <Logo className="max-[345px]:[&>span]:text-[18px]" />
        </Link>
        <HideOnHome>
          <div className="order-3 w-full md:order-none md:max-w-2xl md:flex-1">
            <SearchBox lang={lang} labels={searchLabels(t)} />
          </div>
        </HideOnHome>
        <nav className="ms-auto flex items-center gap-0 min-[360px]:gap-1 sm:gap-4 text-sm">
          <Link href={lp(lang, "/baisses-de-prix")} className="hidden font-medium text-deal hover:underline md:inline">
            {t.dropsNav}
          </Link>
          <Link href={lp(lang,"/suivi")} prefetch={false} className="hidden font-medium text-brand lg:inline">{lang==="ar"?"متابعة":"Suivi"}</Link>
          <Link href={lp(lang, "/guides")} className="hidden text-ink-soft hover:text-ink lg:inline">
            {t.guidesNav}
          </Link>
          <Link href={lp(lang, "/paras")} className="hidden text-ink-soft hover:text-ink lg:inline">
            {t.paras}
          </Link>
          <Link href={lp(lang, "/ajouter-ma-para")} className="hidden text-ink-soft hover:text-ink sm:inline">
            {t.addPara}
          </Link>
          <Link href={lp(lang, "/scanner")} aria-label={t.scanNav} title={t.scanNav} className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-brand">
            <ScanBarcode className="h-5 w-5" aria-hidden />
          </Link>
          <FavLink href={lp(lang, "/favoris")} label={t.addHint} />
          <Suspense fallback={null}>
            <LangSwitch lang={lang} label={t.lang} code={t.langCode} />
          </Suspense>
          <details className="relative lg:hidden">
            <summary aria-label="Menu" className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-brand">
              <Menu className="h-5 w-5" aria-hidden />
            </summary>
            <div className="absolute end-0 top-full z-50 mt-2 w-56 rounded-xl border border-line bg-paper p-2 shadow-lg">
              <Link href={lp(lang, "/baisses-de-prix")} prefetch={false} className="block rounded-lg px-3 py-2.5 font-medium text-deal hover:bg-mist">
                {t.dropsNav}
              </Link>
              <Link href={lp(lang, "/guides")} prefetch={false} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-mist">
                {t.guidesNav}
              </Link>
              <Link href={lp(lang, "/suivi")} prefetch={false} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-mist">{lang==="ar"?"الأسعار المتابَعة":"Mes prix suivis"}</Link>
              <Link href={lp(lang, "/marques")} prefetch={false} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-mist">
                {t.allBrands}
              </Link>
              <Link href={lp(lang, "/paras")} prefetch={false} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-mist">
                {t.paras}
              </Link>
              <Link href={lp(lang, "/ajouter-ma-para")} prefetch={false} className="block rounded-lg px-3 py-2.5 text-ink-soft hover:bg-mist">
                {t.addPara}
              </Link>
            </div>
          </details>
        </nav>
      </div>
      <HideOnHome mobileOnly>
      <nav className="border-t border-line">
        <ul className="scrollbar-none mx-auto flex max-w-7xl gap-5 overflow-x-auto px-4 text-sm">
          {CATEGORY_IDS.filter((c) => c !== "autres").map((c) => {
            const m = menu[c];
            return (
              <li key={c} className="group shrink-0">
                <Link href={lp(lang, `/categorie/${c}`)} prefetch={false} className="flex items-center gap-1.5 border-b-2 border-transparent py-2.5 text-ink hover:border-brand hover:text-brand group-hover:border-brand group-hover:text-brand">
                  <CategoryIcon id={c} className="h-4 w-4 text-brand/80" />
                  {t.catNames[c]}
                </Link>
                {m && m.brands.length ? (
                  <div className="absolute inset-x-0 top-full hidden border-t border-line bg-paper shadow-[0_12px_24px_-12px_rgba(0,0,0,0.25)] md:group-hover:block">
                    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 lg:grid-cols-[1fr_1.4fr]">
                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t.menuBrands}</p>
                        <ul className="columns-2 gap-6 sm:columns-3" dir="ltr">
                          {m.brands.map((b) => (
                            <li key={b.slug} className="break-inside-avoid py-1">
                              <Link href={lp(lang, b.combo ? `/marque/${b.slug}/${c}` : `/marque/${b.slug}`)} prefetch={false} className="hover:text-brand hover:underline">
                                {b.name}
                              </Link>{" "}
                              <span className="text-xs text-ink-soft num">{b.count}</span>
                            </li>
                          ))}
                        </ul>
                        <Link href={lp(lang, `/categorie/${c}`)} prefetch={false} className="mt-4 inline-block font-medium text-brand hover:underline">
                          {t.menuAll(t.catNames[c], m.count.toLocaleString("fr-FR"))}
                        </Link>
                      </div>
                      <div className="hidden lg:block">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t.menuPopular}</p>
                        <ul className="grid grid-cols-3 gap-4">
                          {m.products.map((p) => (
                            <li key={p.id}>
                              <Link href={lp(lang, `/produit/${p.slug}`)} prefetch={false} className="group/p block rounded-lg border border-line p-3 hover:border-brand">
                                <span className="block h-28">
                                  <ProductImage images={p.images} alt="" className="h-full w-full object-contain" />
                                </span>
                                <span className="mt-2 block text-xs uppercase text-ink-soft">{p.brand}</span>
                                <span className="line-clamp-2 group-hover/p:text-brand" dir="auto">
                                  {p.title}
                                </span>
                                <span className="mt-1 block text-xs text-ink-soft">
                                  {t.menuFrom} <b className="text-sm font-semibold text-brand num">{fmt(p.minPrice)} {cur}</b>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
          <li className="shrink-0">
            <Link href={lp(lang, "/marques")} className="block border-b-2 border-transparent py-2.5 font-medium text-ink hover:border-brand hover:text-brand">
              {t.allBrands}
            </Link>
          </li>
        </ul>
      </nav>
      </HideOnHome>
    </header>
  );
}
