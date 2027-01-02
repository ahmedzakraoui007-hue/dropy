import { Suspense } from "react";
import Link from "next/link";
import { getT } from "@/lib/i18n";
import { lp, type Lang } from "@/lib/site";
import { guideLabel, guidesForCategory } from "@/content/guides";
import { CATEGORY_IDS, megaMenu } from "@/lib/catalog";
import Logo from "./Logo";
import SearchBox from "./SearchBox";
import HeaderSearch from "./HeaderSearch";
import CatalogMenu from "./CatalogMenu";
import LangSwitch from "./LangSwitch";
import FavLink from "./FavLink";
import { searchLabels } from "./labels";
import { Menu, ScanBarcode } from "lucide-react";

export default function Header({ lang }: { lang: Lang }) {
  const { t } = getT(lang);
  const menu = megaMenu();
  return (
    <header className="relative z-40 bg-paper shadow-[0_1px_0_var(--color-line)] md:sticky md:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-1 gap-y-2.5 px-3 py-3 sm:gap-x-6 sm:px-4">
        <Link href={lp(lang, "/")} prefetch={false} aria-label="Paramini" className="shrink-0">
          <Logo className="max-[345px]:[&>span]:text-[18px]" />
        </Link>
        <div className="order-3 w-full md:order-none md:min-w-0 md:max-w-2xl md:flex-1">
          <Suspense fallback={<SearchBox lang={lang} labels={searchLabels(t)} />}>
            <HeaderSearch lang={lang} labels={searchLabels(t)} />
          </Suspense>
        </div>
        <nav className="ms-auto flex items-center gap-0 min-[360px]:gap-1 sm:gap-4 text-sm">
          <Link href={lp(lang, "/baisses-de-prix")} prefetch={false} className="hidden font-medium text-deal hover:underline lg:inline">
            {t.dropsNav}
          </Link>
          <Link href={lp(lang,"/suivi")} prefetch={false} className="hidden font-medium text-brand lg:inline">{lang==="ar"?"متابعة":"Suivi"}</Link>
          <Link href={lp(lang, "/guides")} prefetch={false} className="hidden text-ink-soft hover:text-ink lg:inline">
            {t.guidesNav}
          </Link>
          <Link href={lp(lang, "/paras")} prefetch={false} className="hidden text-ink-soft hover:text-ink lg:inline">
            {t.paras}
          </Link>
          <Link href={lp(lang, "/ajouter-ma-para")} prefetch={false} className="hidden text-ink-soft hover:text-ink xl:inline">
            {t.addPara}
          </Link>
          <Link href={lp(lang, "/scanner")} prefetch={false} aria-label={t.scanNav} title={t.scanNav} className="grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-brand">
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
      <CatalogMenu
          label={lang === "ar" ? "أقسام البارافارماسي" : "Rayons parapharmacie"}
          allLabel={lang === "ar" ? "كل الأقسام" : "Tous les rayons"}
          closeLabel={lang === "ar" ? "إغلاق الأقسام" : "Fermer les rayons"}
          expandLabel={lang === "ar" ? "اعرض الأقسام الفرعية والماركات" : "Afficher les sous-rayons et les marques"}
          aislesLabel={t.subAisles}
          featuredLabel={t.menuBrands}
          brandsHref={lp(lang, "/marques")}
          brandsLabel={lang === "ar" ? "الماركات" : "Marques"}
          items={CATEGORY_IDS.filter((category) => category !== "autres" && menu[category]?.count).map((category) => ({
            id: category,
            title: t.catNames[category],
            href: lp(lang, "/categorie/" + category),
            browse: t.menuAll(t.catNames[category], menu[category].count.toLocaleString(lang === "ar" ? "ar-TN" : "fr-TN")),
            aisles: guidesForCategory(category).map((g) => ({ name: guideLabel(g, lang), href: lp(lang, "/guide/" + g.slug) })),
            brands: menu[category].brands.map((brand) => ({
              name: brand.name,
              count: brand.count,
              href: lp(lang, brand.combo
                ? "/marque/" + brand.slug + "/" + category
                : "/categorie/" + category + "?brand=" + encodeURIComponent(brand.slug)),
            })),
          }))}
        />
    </header>
  );
}
