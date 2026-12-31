import JsonLd from "@/components/JsonLd";
import GuideAd from "@/components/GuideAd";
import type { Metadata } from "next";
import Link from "next/link";
import { fmt, guideProducts } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { abs, alternates, lp, type Lang } from "@/lib/site";
import { GUIDES } from "@/content/guides";
import Breadcrumbs from "@/components/Breadcrumbs";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  const { t } = getT(lang);
  return { title: t.guidesTitle, description: t.guidesIntro, alternates: alternates(lang, "/guides") };
}

export default async function Guides({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const { t } = getT(lang);
  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.guidesNav }]} />
      <h1 className="pm-display text-[1.75rem] leading-[1.1] md:text-[2.6rem]">{t.guidesTitle}</h1>
      <p className="mt-1 max-w-3xl text-ink-soft">{t.guidesIntro}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => {
          const d = guideProducts(g.cat, g.match, g.exclude);
          return (
            <li key={g.slug}>
              <Link href={lp(lang, `/guide/${g.slug}`)} className="block h-full rounded-lg border border-line p-4 hover:border-brand">
                <span className="block text-xs uppercase text-ink-soft">{t.catNames[g.cat]}</span>
                <span className="mt-0.5 block font-semibold">{t.guideH1(g[lang].name)}</span>
                <span className="mt-1 block text-sm text-ink-soft num">
                  {d.compared} · {t.fromPrice} {fmt(d.min)} DT
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: t.guidesTitle,
        url: abs(lang, "/guides"),
        inLanguage: lang === "ar" ? "ar-TN" : "fr-TN",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: GUIDES.map((g,i)=>({
            "@type": "ListItem", position: i+1, name: t.guideH1(g[lang].name), url: abs(lang, "/guide/"+g.slug)
          }))
        }
      }} />
      <GuideAd lang={lang} />
    </div>
  );
}
