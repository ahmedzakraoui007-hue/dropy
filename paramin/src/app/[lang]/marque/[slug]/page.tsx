import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Results, { type ListParams } from "@/components/Results";
import Breadcrumbs from "@/components/Breadcrumbs";
import { brands, stats } from "@/lib/catalog";
import { getT } from "@/lib/i18n";
import { alternates, type Lang } from "@/lib/site";
import { brandSeo } from "@/content/seo";

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const sp = await searchParams;
  const b = brands().find((x) => x.slug === slug);
  if (!b) return {};
  const v = { brand: b.name, count: b.count, shops: stats().shops, year: new Date().getFullYear() };
  const seo = brandSeo[lang];
  return {
    title: { absolute: fill(seo.title, v) },
    description: fill(seo.description, v),
    alternates: alternates(lang, `/marque/${slug}`),
    robots: b.count < 2 || Object.keys(sp).some((k) => k !== "page") ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang; slug: string }>; searchParams: Promise<ListParams> }) {
  const { lang, slug } = await params;
  const b = brands().find((x) => x.slug === slug);
  if (!b) notFound();
  const { t } = getT(lang);
  const v = { brand: b.name, count: b.count, shops: stats().shops, year: new Date().getFullYear() };
  return (
    <Results lang={lang} basePath={`/marque/${slug}`} params={await searchParams} fixed={{ brand: slug }} title={b.name} intro={<p>{fill(brandSeo[lang].intro, v)}</p>}>
      <Breadcrumbs lang={lang} items={[{ name: t.home, path: "/" }, { name: t.allBrands, path: "/marques" }, { name: b.name, path: `/marque/${slug}` }]} />
    </Results>
  );
}
