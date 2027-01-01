import Link from "next/link";
import { fmtDate, getT } from "@/lib/i18n";
import { activeShops, brands, CATEGORY_IDS, stats } from "@/lib/catalog";
import { lp, type Lang } from "@/lib/site";
import Logo from "./Logo";
import { legal } from "@/content/legal";
import { LEGAL_PATHS } from "./LegalPage";
import { GUIDES } from "@/content/guides";
import { about, observatory } from "@/content/geo";

export default function Footer({ lang }: { lang: Lang }) {
  const { t } = getT(lang);
  const s = stats();
  const top = brands().slice(0, 10);
  const shops = [...activeShops()].sort((a, b) => b.offers - a.offers).slice(0, 10);
  const col = "space-y-1.5 text-sm text-white/75";
  const head = "mb-3 text-sm font-semibold text-white";
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo className="[&_path]:fill-[#6fd49b] [&_span]:!text-white" />
          <p className="max-w-xs text-sm leading-relaxed text-white/75">{t.footerAbout}</p>
          <p className="text-xs text-white/75">
            {t.footerUpdated} {fmtDate(s.generatedAt, lang)}
          </p>
        </div>
        <div>
          <p className={head}>{t.categories}</p>
          <ul className={col}>
            {CATEGORY_IDS.filter((c) => c !== "autres").map((c) => (
              <li key={c}>
                <Link href={lp(lang, `/categorie/${c}`)} className="hover:text-white">
                  {t.catNames[c]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={head}>{t.brands}</p>
          <ul className={col}>
            {top.map((b) => (
              <li key={b.slug}>
                <Link href={lp(lang, `/marque/${b.slug}`)} className="hover:text-white" dir="ltr">
                  {b.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={lp(lang, "/marques")} className="font-medium text-[#8fe3b3] hover:underline">
                {t.allBrands}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className={head}>{t.guidesNav}</p>
          <ul className={col}>
            <li>
              <Link href={lp(lang, "/baisses-de-prix")} className="font-medium text-[#8fe3b3] hover:underline">
                {t.dropsNav}
              </Link>
            </li>
            {GUIDES.slice(0, 9).map((g) => (
              <li key={g.slug}>
                <Link href={lp(lang, `/guide/${g.slug}`)} className="hover:text-white">
                  {g[lang].name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={lp(lang, "/guides")} className="font-medium text-[#8fe3b3] hover:underline">
                {t.guidesNav}
              </Link>
            </li>
            <li>
              <Link href={lp(lang, "/observatoire")} className="hover:text-white">
                {observatory[lang].nav}
              </Link>
            </li>
            <li>
              <Link href={lp(lang, "/a-propos")} className="hover:text-white">
                {about[lang].nav}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className={head}>{t.shopsBlock}</p>
          <ul className={col}>
            {shops.map((sh) => (
              <li key={sh.id}>
                <Link href={`${lp(lang, "/recherche")}?shop=${sh.id}`} className="hover:text-white">
                  {sh.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={lp(lang, "/ajouter-ma-para")} className="font-medium text-[#8fe3b3] hover:underline">
                {t.addPara}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 text-xs text-white/75">
          <p>
            © {new Date(s.generatedAt).getFullYear()} Paramini · {t.footerBy}
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            {(Object.keys(LEGAL_PATHS) as (keyof typeof LEGAL_PATHS)[]).map((k) => (
              <Link key={k} href={lp(lang, LEGAL_PATHS[k])} className="hover:text-white hover:underline">
                {legal[lang][k].title}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
