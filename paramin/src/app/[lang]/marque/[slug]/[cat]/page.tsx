import { listingSeo } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import StatsIntro from "@/components/StatsIntro";
import { BRAND_CAT_MIN, brandCategories, brands, CATEGORY_IDS, listStats } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { alternates, hasCatalogFilter, lp, type Lang } from "@/lib/site";

export const revalidate = 86400;

function resolve(slug: string, cat: string) {
  if (!(CATEGORY_IDS as readonly string[]).includes(cat) || cat === "autres") return null;
  const b = brands().find((x) => x.slug === slug);
  if (!b) return null;
  const s = listStats({ brand: slug, category: cat });
  if (!s.count) return null;
  return { b, s };
}

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string; cat: string }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang, slug, cat } = await params;
  const r = resolve(slug, cat);
  if (!r) return { robots: { index: false } };
  const { t } = getT(lang);
  const sp = await searchParams;
  const catName = t.catNames[cat];
  const listing = listingSeo(lang, `/marque/${slug}/${cat}`, sp, r.s.count);
  return {
    title: { absolute: t.bcTitle(r.b.name, catName, r.s.count) + listing.suffix },
    description: t.bcDesc(r.b.name, catName, r.s.count, r.s.shops),
    alternates: listing.alternates,
    robots: r.s.count < BRAND_CAT_MIN || r.s.compared < 2 || listing.noindex ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string; cat: string }>; searchParams: Promise<ListParams> }) {
  const { lang, slug, cat } = await params;
  const r = resolve(slug, cat);
  if (!r) {
    if (slug === "pharmashop" && cat === "materiel") redirect(lp(lang, "/paras/pharmashop?cat=materiel"));
    if (slug === "ml-para-tunisie" && cat === "cheveux") redirect(lp(lang, "/paras/mlpara?cat=cheveux"));
    if ((CATEGORY_IDS as readonly string[]).includes(cat) && brands().some(b => b.slug === slug))
      redirect(lp(lang, "/marque/" + slug));
    notFound();
  }
  const { t } = getT(lang);
  const catName = t.catNames[cat];
  const siblings = brandCategories(slug).filter(([c]) => c !== cat);
  return (
    <Results
      lang={lang}
      basePath={`/marque/${slug}/${cat}`}
      params={await searchParams}
      fixed={{ brand: slug, category: cat }}
      title={t.bcH1(r.b.name, catName)}
      schema
      intro={<StatsIntro lang={lang} t={t} filter={{ brand: slug, category: cat }} lead={t.bcDesc(r.b.name, catName, r.s.count, r.s.shops)} />}
      between={
        siblings.length ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-ink-soft">{r.b.name} :</span>
            {siblings.map(([c, n]) => (
              <Link key={c} href={lp(lang, `/marque/${slug}/${c}`)} className="text-brand hover:underline">
                {t.catNames[c]} ({n})
              </Link>
            ))}
          </p>
        ) : null
      }
    >
      <Breadcrumbs
        lang={lang}
        items={[
          { name: t.home, path: "/" },
          { name: r.b.name, path: `/marque/${slug}` },
          { name: catName, path: `/marque/${slug}/${cat}` },
        ]}
      />
    </Results>
  );
}
