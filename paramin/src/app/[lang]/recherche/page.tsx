import type { Metadata } from "next";
import Results, { type ListParams } from "@/components/Results";
import { getT } from "@/lib/i18n";
import { alternates, type Lang } from "@/lib/site";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<ListParams> }): Promise<Metadata> {
  const { lang } = await params;
  const { q } = await searchParams;
  const ar = lang === "ar";
  return {
    title: q ? (ar ? `سعر ${q} في تونس` : `Prix ${q} en Tunisie`) : getT(lang).t.search,
    robots: { index: false, follow: true },
    alternates: alternates(lang, "/recherche"),
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<ListParams> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const { t } = getT(lang);
  return <Results lang={lang} basePath="/recherche" params={sp} title={sp.q ? `« ${sp.q} »` : t.search} />;
}
